//go:build e2e

package main

import (
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"testing"

	"github.com/0xERR0R/meterNG/internal/config"
	"github.com/0xERR0R/meterNG/internal/storage"
)

func TestE2E(t *testing.T) {
	t.Setenv("METER_METERS", "Water (m³), Electricity (kWh)")
	cfg, err := config.New()
	if err != nil {
		t.Fatal(err)
	}
	db, err := storage.InitDB(filepath.Join(t.TempDir(), "meterng.db"))
	if err != nil {
		t.Fatal(err)
	}
	conn, err := db.DB()
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	server := httptest.NewServer(initializeRouter(storage.New(db), cfg))
	defer server.Close()

	cmd := exec.Command("npm", "test")
	cmd.Dir = "web/app/e2e"
	cmd.Env = append(os.Environ(), "METER_E2E_URL="+server.URL)
	cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
	if err := cmd.Run(); err != nil {
		t.Fatal(err)
	}
}
