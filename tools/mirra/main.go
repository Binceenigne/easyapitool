// mirra is the standalone Windows client for the local Mirra agent API.
package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"time"
)

type object = map[string]any

// AppData can be redirected into a stale package cache in MSIX hosts.
var root = filepath.Join(os.Getenv("USERPROFILE"), ".mirra", "agent")
var client = &http.Client{Transport: &http.Transport{Proxy: nil, DisableKeepAlives: true},
	Timeout: 30 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
var offline = errors.New("Mirra 本机接口未连接。运行 mirra skill 获取启动说明")

func call(method, path string, body object, secret string) (object, error) {
	var c struct {
		Port  int
		Token string
	}
	raw, err := os.ReadFile(filepath.Join(root, "connection.json"))
	if err != nil || json.Unmarshal(raw, &c) != nil || c.Port < 1 || c.Port > 65535 || len(c.Token) < 32 {
		return nil, offline
	}
	var data []byte
	if body != nil {
		data, err = json.Marshal(body)
		if err != nil {
			return nil, err
		}
	}
	req, err := http.NewRequest(method, fmt.Sprintf("http://127.0.0.1:%d/v1/%s", c.Port, path), bytes.NewReader(data))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.Token)
	if secret != "" {
		req.Header.Set("X-Mirra-Provider-Key", secret)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	resp, err := client.Do(req)
	if err != nil {
		return nil, offline
	}
	defer resp.Body.Close()
	var out object
	if json.NewDecoder(resp.Body).Decode(&out) != nil {
		return nil, errors.New("Mirra 回复不是有效 JSON")
	}
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("HTTP %d · %v", resp.StatusCode, out["error"])
	}
	return out, nil
}
func get(path string) (object, error) { return call("GET", path, nil, "") }

func start() (object, error) {
	if r, e := get("status"); e == nil {
		return r, nil
	}
	if _, err := os.Stat(filepath.Join(root, "..", "api_tools.db")); err != nil {
		return nil, errors.New("请先从 Windows 文件资源管理器打开一次新版 Mirra，初始化桌面账号")
	}
	raw, e := os.ReadFile(filepath.Join(root, "launch.json"))
	var args []string
	if e != nil || json.Unmarshal(raw, &args) != nil || len(args) == 0 || !filepath.IsAbs(args[0]) {
		return nil, errors.New("启动记录缺失，请先打开一次 Mirra 客户端")
	}
	cmd := exec.Command(args[0], append(args[1:], "--agent-server")...)
	cmd.Dir = filepath.Dir(args[0])
	cmd.Env = append(os.Environ(), "PYINSTALLER_RESET_ENVIRONMENT=1")
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	if err := cmd.Start(); err != nil {
		return nil, err
	}
	exited := make(chan struct{})
	go func() { _ = cmd.Wait(); close(exited) }()
	for i := 0; i < 120; i++ {
		if r, e := get("status"); e == nil {
			return r, nil
		}
		select {
		case <-exited:
			return nil, errors.New("服务未启动。如 Mirra 已打开，请在设置中开启本机 AI 接口")
		case <-time.After(250 * time.Millisecond):
		}
	}
	return nil, errors.New("启动超时，请在 Mirra 设置中检查本机 AI 接口")
}
func segment(s string) (string, error) {
	if s == "" || strings.ContainsAny(s, "/\\?#%") || s == "." || s == ".." {
		return "", errors.New("无效的标识符")
	}
	return url.PathEscape(s), nil
}

func wait(id string, seconds int) (object, error) {
	end := time.Now().Add(time.Duration(seconds) * time.Second)
	for {
		r, err := get("jobs/" + id)
		if err != nil {
			return nil, err
		}
		switch r["status"] {
		case "completed":
			return r, nil
		case "interrupted", "failed", "cancelled":
			return r, fmt.Errorf("任务 %s · %s", id, r["status"])
		}
		if time.Now().After(end) {
			return r, fmt.Errorf("等待超时，任务 %s 仍在后台运行，可继续 wait", id)
		}
		time.Sleep(time.Second)
	}
}

const help = `mirra skill | start | status | stop | current | keys | styles [ID] | compose
mirra plan | submit | run [--file mirra.json | --json JSON] [--workspace NAME] [--id ID]
mirra jobs [--workspace NAME] | get ID | wait ID [--timeout SECONDS] | cancel ID
mirra workspaces | config NAME [--file FILE] | init DIRECTORY
Use the desktop selection by default. Pass --key ID to override it for one request.
Use mirra skill for the full guide.`

func execute(args []string) (object, error) {
	if len(args) == 0 || args[0] == "help" || args[0] == "--help" {
		fmt.Println(help)
		return nil, nil
	}
	command, rest := args[0], args[1:]
	id := ""
	if command == "config" || command == "get" || command == "wait" || command == "cancel" || (command == "styles" && len(rest) > 0) {
		if len(rest) == 0 {
			return nil, errors.New("缺少 ID 或工作区名称")
		}
		var err error
		id, err = segment(rest[0])
		if err != nil {
			return nil, err
		}
		rest = rest[1:]
	}
	if command == "init" && len(rest) == 1 {
		return example(rest[0])
	}
	if len(rest) == 0 {
		switch command {
		case "skill":
			if r, e := get("skill"); e == nil && r["skill"] != nil {
				fmt.Print(r["skill"])
				return nil, nil
			}
			raw, err := os.ReadFile(filepath.Join(root, "SKILL.md"))
			if err == nil {
				fmt.Print(string(raw))
			}
			return nil, err
		case "start":
			return start()
		case "stop":
			return call("POST", "stop", object{}, "")
		case "status", "keys", "current", "workspaces", "jobs":
			return get(command)
		case "styles":
			if id != "" {
				return get("styles/" + id)
			}
			return get("styles")
		case "get":
			return get("jobs/" + id)
		case "cancel":
			return call("POST", "jobs/"+id+"/cancel", object{}, "")
		case "config":
			return get("workspaces/" + id)
		}
	}
	if command == "jobs" && len(rest) == 2 && rest[0] == "--workspace" {
		return get("jobs?workspace=" + url.QueryEscape(rest[1]))
	}
	if command == "wait" {
		timeout := 3600
		if len(rest) > 0 {
			if len(rest) != 2 || rest[0] != "--timeout" {
				return nil, errors.New("wait ID [--timeout SECONDS]")
			}
			var err error
			timeout, err = strconv.Atoi(rest[1])
			if err != nil || timeout < 1 {
				return nil, errors.New("无效的等待时间")
			}
		}
		return wait(id, timeout)
	}
	switch command {
	case "config", "plan", "compose", "run", "submit":
	default:
		return nil, errors.New(help)
	}
	req, key, timeout, err := parse(rest)
	if err != nil {
		return nil, err
	}
	switch command {
	case "config":
		if key != "" || req["defaults"] == nil || len(req) != 1 {
			return nil, errors.New("工作区只允许保存 defaults")
		}
		return call("PUT", "workspaces/"+id, req, "")
	case "compose":
		return call("POST", "compose", req, "")
	case "plan":
		return call("POST", "plan", req, "")
	default:
		r, err := call("POST", "jobs", req, key)
		if command == "submit" || err != nil {
			return r, err
		}
		jid, e := segment(fmt.Sprint(r["id"]))
		if e != nil {
			return nil, e
		}
		fmt.Fprintln(os.Stderr, "Mirra ·", jid)
		return wait(jid, timeout)
	}
}

func main() {
	if !filepath.IsAbs(root) {
		fmt.Fprintln(os.Stderr, `{"error":"无法定位 Windows 用户目录"}`)
		os.Exit(1)
	}
	r, err := execute(os.Args[1:])
	enc := json.NewEncoder(os.Stdout)
	enc.SetEscapeHTML(false)
	if r != nil {
		if e := enc.Encode(r); e != nil {
			err = e
		}
	}
	if err != nil {
		_ = json.NewEncoder(os.Stderr).Encode(object{"error": err.Error()})
		os.Exit(1)
	}
}

func readConfig(file, inline string) (object, string, error) {
	var raw []byte
	dir, err := os.Getwd()
	if err != nil {
		return nil, "", err
	}
	switch {
	case file != "" && inline != "":
		return nil, "", errors.New("--file 和 --json 只能选一项")
	case file == "-":
		raw, err = io.ReadAll(io.LimitReader(os.Stdin, 2*1024*1024+1))
	case file != "":
		if st, e := os.Stat(file); e == nil && st.IsDir() {
			file = filepath.Join(file, "mirra.json")
		}
		dir = filepath.Dir(file)
		raw, err = os.ReadFile(file)
	case inline != "":
		raw = []byte(inline)
	default:
		return object{}, dir, nil
	}
	if err != nil {
		return nil, "", err
	}
	var req object
	if len(raw) > 2*1024*1024 || json.Unmarshal(bytes.TrimPrefix(raw, []byte{239, 187, 191}), &req) != nil || req == nil {
		return nil, "", errors.New("需要 2 MiB 以内的 UTF-8 JSON 对象")
	}
	return req, dir, nil
}
