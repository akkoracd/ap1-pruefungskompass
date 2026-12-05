//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/exec"
	"runtime"
)

// Für Linux/macOS (Entwicklung und Tests): Meldungen auf der Konsole, Standardbrowser öffnen.

func fatal(msg string, err error) {
	fmt.Fprintf(os.Stderr, "%s: %s (%v)\n", appName, msg, err)
	os.Exit(1)
}

func notice(msg string) { fmt.Println(appName+":", msg) }

func openApp(url string) error {
	name := "xdg-open"
	if runtime.GOOS == "darwin" {
		name = "open"
	}
	return exec.Command(name, url).Start()
}
