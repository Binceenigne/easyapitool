package main

import (
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

func example(dir string) (object, error) {
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, err
	}
	name, err := filepath.Abs(filepath.Join(dir, "mirra.json"))
	if err != nil {
		return nil, err
	}
	f, err := os.OpenFile(name, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if err != nil {
		return nil, err
	}
	_, err = io.WriteString(f, `{
  "workspace": "demo",
  "parallel": 2,
  "tasks": [
    {"op":"compose","prompt":"雨后傍晚的海岸灯塔","styles":["pixel-art"]},
    {"op":"compose","prompt":"雨后傍晚的海岸灯塔","styles":["pbr-material"]}
  ]
}
`)
	closeErr := f.Close()
	if err != nil {
		return nil, err
	}
	return object{"file": name}, closeErr
}

func resolveRefs(req object, dir string) error {
	if refs, ok := req["refs"].([]any); ok {
		for i, val := range refs {
			s, ok := val.(string)
			if !ok || s == "" {
				return errors.New("refs 需要图片文件路径")
			}
			if !filepath.IsAbs(s) {
				s = filepath.Join(dir, s)
			}
			p, err := filepath.Abs(s)
			if err != nil {
				return err
			}
			refs[i] = p
		}
	}
	return nil
}

func parse(args []string) (object, string, int, error) {
	f := flag.NewFlagSet("mirra", flag.ContinueOnError)
	f.SetOutput(io.Discard)
	var file, inline, base, env, agentModel string
	var refs, styles []any
	var minimal bool
	override := object{}
	f.StringVar(&file, "file", "", "")
	f.StringVar(&inline, "json", "", "")
	f.StringVar(&base, "base-url", "", "")
	f.StringVar(&env, "api-key-env", "", "")
	f.StringVar(&agentModel, "agent-model", "", "")
	f.BoolVar(&minimal, "minimal", false, "")
	timeout := f.Int("timeout", 3600, "")
	search := f.Bool("search", false, "")
	for _, name := range strings.Fields("op prompt model key background format quality complexity ratio size resolution reasoning effort reasoning-model parent session workspace id name palette") {
		f.Func(name, "", func(s string) error {
			field := name
			switch name {
			case "id":
				field = "requestId"
			case "key":
				field = "keyId"
			case "reasoning-model":
				field = "reasoningModel"
			}
			override[field] = s
			return nil
		})
	}
	for _, name := range []string{"count", "parallel", "frames"} {
		f.Func(name, "", func(s string) error { n, e := strconv.Atoi(s); override[name] = n; return e })
	}
	f.Func("ref", "", func(s string) error {
		path, err := filepath.Abs(s)
		refs = append(refs, path)
		return err
	})
	f.Func("style", "", func(s string) error {
		id, options, ok := strings.Cut(s, ":")
		if !ok {
			styles = append(styles, s)
			return nil
		}
		choices := object{}
		for _, p := range strings.Split(options, ",") {
			key, value, ok := strings.Cut(p, "=")
			if !ok || key == "" || value == "" || choices[key] != nil {
				return errors.New("需要 style-id:step=value,step=value")
			}
			choices[key] = value
		}
		styles = append(styles, object{"id": id, "choices": choices})
		return nil
	})
	if e := f.Parse(args); e != nil {
		return nil, "", 0, e
	}
	if f.NArg() != 0 || *timeout < 1 {
		return nil, "", 0, errors.New("请检查参数及 --timeout")
	}
	req, dir, e := readConfig(file, inline)
	if e != nil {
		return nil, "", 0, e
	}
	if refs != nil {
		override["refs"] = refs
	}
	if styles != nil {
		override["styles"] = styles
	}
	f.Visit(func(x *flag.Flag) {
		if x.Name == "search" {
			override["search"] = *search
		}
	})
	for _, k := range []string{"workspace", "requestId", "parallel"} {
		if v, ok := override[k]; ok {
			req[k] = v
			delete(override, k)
		}
	}
	// Never send a process credential to an endpoint selected by an input file.
	key := ""
	if base != "" {
		p := object{"baseUrl": base, "minimal": minimal}
		if agentModel != "" {
			p["agentModel"] = agentModel
		}
		req["provider"] = p
		if env != "" {
			key = os.Getenv(env)
			if key == "" || strings.ContainsAny(key, "\r\n") {
				return nil, "", 0, errors.New("外部 API 密钥环境变量未设置或无效")
			}
		}
	} else if env != "" || minimal || agentModel != "" {
		return nil, "", 0, errors.New("外部参数需同时显式传入 --base-url")
	}
	rows := []any{req}
	if tasks, ok := req["tasks"].([]any); ok {
		rows = tasks
	}
	for _, el := range rows {
		row, ok := el.(object)
		if !ok {
			return nil, "", 0, errors.New("tasks 每项须为对象")
		}
		for k, v := range override {
			row[k] = v
		}
		if e := resolveRefs(row, dir); e != nil {
			return nil, "", 0, fmt.Errorf("参考图路径错误 %w", e)
		}
	}
	return req, key, *timeout, nil
}
