package config

import "testing"

func TestLocalHostOverride(t *testing.T) {
	t.Setenv("METER_HOST", "127.0.0.1")
	cfg, err := initViper()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.Host != "127.0.0.1" {
		t.Errorf("unexpected bind host %q", cfg.Host)
	}
}

func TestDatabasePath(t *testing.T) {
	for _, tc := range []struct{ env, want string }{
		{"", "/data/meterng.db"},
		{".data/local.db", ".data/local.db"},
	} {
		t.Setenv("METER_DB_PATH", tc.env)
		cfg, err := initViper()
		if err != nil {
			t.Fatal(err)
		}
		if cfg.DBPath != tc.want {
			t.Errorf("METER_DB_PATH=%q: got %q, want %q", tc.env, cfg.DBPath, tc.want)
		}
	}
}
