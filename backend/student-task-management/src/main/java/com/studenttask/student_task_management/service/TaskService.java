
package com.studenttask.student_task_management.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.studenttask.student_task_management.entity.Task;
import com.studenttask.student_task_management.entity.User;
import com.studenttask.student_task_management.repository.TaskRepository;
import com.studenttask.student_task_management.repository.UserRepository;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository,
                       UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    // Create a new task
    public Task createTask(Task task, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        task.setUser(user);
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());

        return taskRepository.save(task);
    }

    // Get all tasks of a student
    public List<Task> getAllTasks(Long userId) {
        return taskRepository.findByUserUserId(userId);
    }

    // Get tasks by status
    public List<Task> getTasksByStatus(Long userId, String status) {
        return taskRepository.findByUserUserIdAndStatus(userId, status);
    }

    // Update a task
    public Task updateTask(Long taskId, Long userId, Task updatedTask) {

        Task existingTask = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (!existingTask.getUser().getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized task access");
        }

        existingTask.setTitle(updatedTask.getTitle());
        existingTask.setSubject(updatedTask.getSubject());
        existingTask.setDescription(updatedTask.getDescription());
        existingTask.setPriority(updatedTask.getPriority());
        existingTask.setStatus(updatedTask.getStatus());
        existingTask.setDueDate(updatedTask.getDueDate());
        existingTask.setUpdatedAt(LocalDateTime.now());

        return taskRepository.save(existingTask);
    }

    // Delete a task
    public void deleteTask(Long taskId, Long userId) {

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (!task.getUser().getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized task access");
        }

        taskRepository.delete(task);
    }
}
