// IT-Prüfungskompass – PC-Version.
//
// Eine einzige Programmdatei: Sie enthält die komplette, statisch gebaute Website (Ordner dist),
// startet einen kleinen Webserver nur für diesen PC (127.0.0.1) und öffnet die App in einem
// eigenen Fenster von Microsoft Edge oder Google Chrome. Es wird nichts installiert und keine
// Verbindung ins Internet benötigt.
//
// Das Programm beendet sich von selbst, wenn einige Minuten lang kein Fenster der App mehr
// geöffnet ist (jede Seite meldet sich regelmäßig über /__kompass/ping).
package main

import (
	"bytes"
	"embed"
	"errors"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"path"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed all:dist
var embedded embed.FS

// version wird beim Bauen gesetzt (-ldflags -X main.version=…).
var version = "dev"

const (
	appName = "IT-Prüfungskompass"
	// Fester Port: Der Lernstand liegt im Browser pro Adresse – mit festem Port bleibt er erhalten.
	port         = 47321
	pingPath     = "/__kompass/ping"
	idleTimeout  = 3 * time.Minute
	startupGrace = 2 * time.Minute
)

// Wird in jede HTML-Seite eingefügt: hält das Programm am Leben, solange ein Fenster offen ist.
const heartbeat = `<script>(function(){function p(){fetch('` + pingPath + `',{cache:'no-store'}).catch(function(){})}p();setInterval(p,20000)})();</script>`

var lastSeen atomic.Int64

func touch() { lastSeen.Store(time.Now().UnixNano()) }

func main() {
	site, err := fs.Sub(embedded, "dist")
	if err != nil {
		fatal("Die Inhalte der App fehlen in dieser Programmdatei.", err)
	}

	addr := fmt.Sprintf("127.0.0.1:%d", port)
	url := "http://" + addr + "/"
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		// Läuft die App schon? Dann nur ein weiteres Fenster öffnen.
		if alreadyRunning(url) {
			if err := openApp(url); err != nil {
				fatal("Die App läuft bereits, aber es konnte kein Fenster geöffnet werden.", err)
			}
			return
		}
		// Port belegt von einem anderen Programm → freien Port nehmen (Lernstand ist dann getrennt).
		ln, err = net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			fatal("Es konnte kein lokaler Port geöffnet werden.", err)
		}
		url = "http://" + ln.Addr().String() + "/"
		notice(fmt.Sprintf("Port %d ist durch ein anderes Programm belegt. Die App läuft deshalb unter %s.\n\nHinweis: Der Lernstand dieser Sitzung wird getrennt gespeichert.", port, url))
	}

	touch()
	srv := &http.Server{Handler: newHandler(site), ReadHeaderTimeout: 10 * time.Second}
	go func() {
		if err := srv.Serve(ln); err != nil && !errors.Is(err, http.ErrServerClosed) {
			fatal("Der lokale Server wurde unerwartet beendet.", err)
		}
	}()

	if os.Getenv("KOMPASS_NO_BROWSER") == "" {
		if err := openApp(url); err != nil {
			fatal("Es wurde kein Browser gefunden. Bitte Microsoft Edge oder Google Chrome installieren.", err)
		}
	} else {
		fmt.Println("IT-Prüfungskompass läuft unter", url)
	}

	// Beenden, wenn keine Seite mehr geöffnet ist.
	start := time.Now()
	for {
		time.Sleep(10 * time.Second)
		idle := time.Since(time.Unix(0, lastSeen.Load()))
		if time.Since(start) > startupGrace && idle > idleTimeout {
			_ = srv.Close()
			return
		}
	}
}

func alreadyRunning(url string) bool {
	c := http.Client{Timeout: 2 * time.Second}
	res, err := c.Get(strings.TrimSuffix(url, "/") + pingPath)
	if err != nil {
		return false
	}
	defer res.Body.Close()
	return res.StatusCode == http.StatusOK && res.Header.Get("X-Kompass") == "1"
}

// newHandler liefert die eingebettete Website aus – wie ein statischer Webhoster:
// /lernen/raid → /lernen/raid/index.html, unbekannte Pfade → 404.html.
func newHandler(site fs.FS) http.Handler {
	modTime := time.Now()
	notFound, _ := fs.ReadFile(site, "404.html")

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		touch()
		w.Header().Set("X-Content-Type-Options", "nosniff")
		if r.URL.Path == pingPath {
			w.Header().Set("X-Kompass", "1")
			w.Header().Set("Cache-Control", "no-store")
			_, _ = w.Write([]byte("ok"))
			return
		}
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			http.Error(w, "Methode nicht erlaubt", http.StatusMethodNotAllowed)
			return
		}

		name, data, ok := resolve(site, r.URL.Path)
		status := http.StatusOK
		if !ok {
			name, data, status = "404.html", notFound, http.StatusNotFound
		}
		if strings.HasSuffix(name, ".html") {
			data = injectHeartbeat(data)
			w.Header().Set("Cache-Control", "no-cache")
		} else if strings.HasPrefix(name, "_astro/") {
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		}
		if status != http.StatusOK {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.WriteHeader(status)
			_, _ = w.Write(data)
			return
		}
		http.ServeContent(w, r, name, modTime, bytes.NewReader(data))
	})
}

// resolve sucht die Datei zu einem URL-Pfad.
func resolve(site fs.FS, urlPath string) (string, []byte, bool) {
	p := strings.TrimPrefix(path.Clean("/"+urlPath), "/")
	candidates := []string{p}
	if p == "" || p == "." {
		candidates = []string{"index.html"}
	} else if path.Ext(p) == "" || strings.HasSuffix(urlPath, "/") {
		candidates = []string{p + "/index.html", p + ".html", p}
	}
	for _, c := range candidates {
		if st, err := fs.Stat(site, c); err == nil && !st.IsDir() {
			if b, err := fs.ReadFile(site, c); err == nil {
				return c, b, true
			}
		}
	}
	return "", nil, false
}

func injectHeartbeat(html []byte) []byte {
	i := bytes.LastIndex(html, []byte("</body>"))
	if i < 0 {
		return html
	}
	out := make([]byte, 0, len(html)+len(heartbeat))
	out = append(out, html[:i]...)
	out = append(out, heartbeat...)
	return append(out, html[i:]...)
}
