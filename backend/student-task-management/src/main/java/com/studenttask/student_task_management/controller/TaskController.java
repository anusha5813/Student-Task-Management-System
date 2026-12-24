
package com.studenttask.student_task_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.studenttask.student_task_management.entity.Task;
import com.studenttask.student_task_management.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // Create a new task
    @PostMapping("/user/{userId}")
    public ResponseEntity<?> createTask(
            @PathVariable Long userId,
            @RequestBody Task task) {

        try {
            Task savedTask = taskService.createTask(task, userId);
            savedTask.setUser(null);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedTask);

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    // Get all tasks for a student
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Task>> getAllTasks(
            @PathVariable Long userId) {

        List<Task> tasks = taskService.getAllTasks(userId);

        tasks.forEach(task -> task.setUser(null));

        return ResponseEntity.ok(tasks);
    }

    // Get tasks by status
    @GetMapping("/user/{userId}/status/{status}")
    public ResponseEntity<List<Task>> getTasksByStatus(
            @PathVariable Long userId,
            @PathVariable String status) {

        List<Task> tasks = taskService.getTasksByStatus(userId, status);

        tasks.forEach(task -> task.setUser(null));

        return ResponseEntity.ok(tasks);
    }

    // Update a task
    @PutMapping("/{taskId}/user/{userId}")
    public ResponseEntity<?> updateTask(
            @PathVariable Long taskId,
            @PathVariable Long userId,
            @RequestBody Task updatedTask) {

        try {
            Task task = taskService.updateTask(taskId, userId, updatedTask);
            task.setUser(null);

            return ResponseEntity.ok(task);

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    // Delete a task
    @DeleteMapping("/{taskId}/user/{userId}")
    public ResponseEntity<?> deleteTask(
            @PathVariable Long taskId,
            @PathVariable Long userId) {

        try {
            taskService.deleteTask(taskId, userId);

            return ResponseEntity.ok("Task deleted successfully");

        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }
}
