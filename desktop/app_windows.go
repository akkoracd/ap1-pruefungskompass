//go:build windows

package main

import (
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"unsafe"
)

var (
	user32         = syscall.NewLazyDLL("user32.dll")
	procMessageBox = user32.NewProc("MessageBoxW")
)

const (
	mbOK        = 0x00000000
	mbIconError = 0x00000010
	mbIconInfo  = 0x00000040
)

func messageBox(text string, flags uintptr) {
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(appName)
	_, _, _ = procMessageBox.Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), flags)
}

func fatal(msg string, err error) {
	messageBox(fmt.Sprintf("%s\n\nTechnische Details: %v", msg, err), mbOK|mbIconError)
	os.Exit(1)
}

func notice(msg string) { messageBox(msg, mbOK|mbIconInfo) }

// browsers liefert Edge und Chrome in der bevorzugten Reihenfolge.
func browsers() []string {
	pf86, pf, local := os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LOCALAPPDATA")
	var out []string
	for _, p := range []string{
		filepath.Join(pf86, `Microsoft\Edge\Application\msedge.exe`),
		filepath.Join(pf, `Microsoft\Edge\Application\msedge.exe`),
		filepath.Join(pf, `Google\Chrome\Application\chrome.exe`),
		filepath.Join(pf86, `Google\Chrome\Application\chrome.exe`),
		filepath.Join(local, `Google\Chrome\Application\chrome.exe`),
	} {
		if st, err := os.Stat(p); err == nil && !st.IsDir() {
			out = append(out, p)
		}
	}
	return out
}

// openApp öffnet die App als eigenes Fenster (App-Modus) mit eigenem Browserprofil,
// damit Lernstand und Einstellungen unabhängig vom normalen Browser gespeichert werden.
func openApp(url string) error {
	profile := filepath.Join(os.Getenv("LOCALAPPDATA"), "IT-Pruefungskompass", "Browserprofil")
	_ = os.MkdirAll(profile, 0o755)
	for _, b := range browsers() {
		cmd := exec.Command(b,
			"--app="+url,
			"--user-data-dir="+profile,
			"--no-first-run",
			"--no-default-browser-check",
			"--disable-background-timer-throttling",
			"--window-size=1366,900",
		)
		if err := cmd.Start(); err == nil {
			go func() { _ = cmd.Wait() }()
			return nil
		}
	}
	// Kein Edge/Chrome gefunden → Standardbrowser
	if err := exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start(); err == nil {
		return nil
	}
	return errors.New("kein Browser gefunden")
}
