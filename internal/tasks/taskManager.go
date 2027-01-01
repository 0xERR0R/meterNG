package tasks

import (
	"log"
	"time"

	"github.com/robfig/cron/v3"
)

type TaskManager struct {
	cron *cron.Cron
}

type TaskFactory func() cron.Job

type Task struct {
	Factory              TaskFactory
	Description          string
	SchedulingDefinition string
}

func NewTaskManager() TaskManager {
	// Existing schedules start with seconds and may omit the day of week.
	parser := cron.NewParser(cron.Second | cron.Minute | cron.Hour | cron.Dom | cron.Month | cron.DowOptional | cron.Descriptor)
	return TaskManager{cron: cron.New(
		cron.WithParser(parser),
		cron.WithChain(cron.Recover(cron.DefaultLogger)),
	)}
}

func (t *TaskManager) RegisterAndStartCronTask(tasks ...Task) {
	for _, task := range tasks {
		if len(task.SchedulingDefinition) > 0 {
			id, err := t.cron.AddJob(task.SchedulingDefinition, task.Factory())
			if err != nil {
				log.Fatal("can't initialize periodical task", task.Description, err)
			}
			schedule := t.cron.Entry(id).Schedule
			log.Printf("✓ cron task '%s' registered, next planned execution: 🕑 %s", task.Description, schedule.Next(time.Now()))
		}
	}
	t.cron.Start()
}
