
package com.studenttask.student_task_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.studenttask.student_task_management.entity.Task;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    // Get all tasks belonging to a particular student
    List<Task> findByUserUserId(Long userId);

    // Get tasks by student and status
    List<Task> findByUserUserIdAndStatus(Long userId, String status);

}
