package tasks

import (
	"testing"
	"time"

	"github.com/stretchr/testify/require"
)

func TestCronScheduleCompatibility(t *testing.T) {
	manager := NewTaskManager()
	start := time.Date(2026, 1, 2, 6, 0, 0, 0, time.UTC)
	for _, spec := range []string{"0 0 7 * * *", "0 0 7 * *", "@hourly"} {
		t.Run(spec, func(t *testing.T) {
			id, err := manager.cron.AddFunc(spec, func() {})
			require.NoError(t, err)
			entry := manager.cron.Entry(id)
			require.Equal(t, start.Add(time.Hour), entry.Schedule.Next(start))
		})
	}
}
