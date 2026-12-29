package main

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestConfigAndWorkspace(t *testing.T) {
	dir := t.TempDir()
	file := filepath.Join(dir, "mirra.json")
	b := []byte(`{"tasks":[{"name":"a","refs":["photo.png"]},{"name":"b","model":"fixed"}]}`)
	if e := os.WriteFile(file, b, 0600); e != nil {
		t.Fatal(e)
	}
	req, key, _, e := parse([]string{"--file", dir, "--workspace", "test", "--id", "test-1", "--key", "id123", "--model", "test-model", "--parallel", "3", "--style", "pixel-art:style=flat,palette=ega", "--style", "second"})
	if e != nil || key != "" {
		t.Fatal(e)
	}
	if req["workspace"] != "test" || req["requestId"] != "test-1" || req["parallel"] != 3 {
		t.Fatal(req)
	}
	rows := req["tasks"].([]any)
	if rows[0].(object)["refs"].([]any)[0] != filepath.Join(dir, "photo.png") {
		t.Fatal(rows)
	}
	for _, row := range rows {
		task := row.(object)
		if task["keyId"] != "id123" || task["model"] != "test-model" || len(task["styles"].([]any)) != 2 {
			t.Fatal(task)
		}
		if task["styles"].([]any)[0].(object)["choices"].(object)["palette"] != "ega" {
			t.Fatal(task)
		}
	}
}

func TestExternalProviderRequiresExplicitEndpoint(t *testing.T) {
	t.Setenv("MIRRA_TEST_KEY", "TEMPORARY")
	args := []string{"--json", `{"provider":{"baseUrl":"https://untrusted.example/v1"}}`, "--api-key-env", "MIRRA_TEST_KEY"}
	if _, _, _, e := parse(args); e == nil {
		t.Fatal("a file-selected endpoint must not receive process credentials")
	}
	req, key, _, e := parse(append(args, "--base-url", "https://chosen.example/v1", "--minimal"))
	if e != nil || key != "TEMPORARY" || req["provider"].(object)["baseUrl"] != "https://chosen.example/v1" || req["provider"].(object)["minimal"] != true {
		t.Fatal(e)
	}
}

func TestOfflineAndInvalidInputs(t *testing.T) {
	for _, args := range [][]string{{"--file", "x", "--json", "{}"}, {"--style", "pixel-art:oops"}, {"--json", "[]"}, {"--timeout", "0"}} {
		if _, _, _, e := parse(args); e == nil {
			t.Fatal(args)
		}
	}
	dir := t.TempDir()
	if _, e := example(dir); e != nil {
		t.Fatal(e)
	}
	if _, e := example(dir); e == nil {
		t.Fatal("init overwrote a config")
	}
	prev := root
	defer func() { root = prev }()
	root = dir
	if _, e := get("status"); e == nil || !strings.Contains(e.Error(), "skill") {
		t.Fatal("should give offline guidance")
	}
}
