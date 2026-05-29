CREATE DATABASE IF NOT EXISTS projectmanagement_db;
USE projectmanagement_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE refresh_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(500) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT DEFAULT NULL,
  owner_id INT NOT NULL,
  color VARCHAR(20) DEFAULT '#e5c100',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE project_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  role ENUM('owner','member') DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_member (project_id, user_id),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT DEFAULT NULL,
  status ENUM('todo','in_progress','review','done') DEFAULT 'todo',
  priority ENUM('low','medium','high') DEFAULT 'medium',
  assigned_to INT DEFAULT NULL,
  due_date DATE DEFAULT NULL,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE task_comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('task_created','task_assigned','comment_added','member_joined') NOT NULL,
  message VARCHAR(500) NOT NULL,
  entity_type ENUM('task','project','comment') DEFAULT 'task',
  entity_id INT DEFAULT NULL,
  project_id INT DEFAULT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed users (password = "password")
INSERT INTO users (name, email, password, avatar) VALUES
('Alice Martin', 'alice@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'https://i.pravatar.cc/150?img=1'),
('Bob Smith', 'bob@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'https://i.pravatar.cc/150?img=2'),
('Clara Diaz', 'clara@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'https://i.pravatar.cc/150?img=3');

INSERT INTO projects (name, description, owner_id, color) VALUES
('Website Redesign', 'Redesign the company website with modern UI.', 1, '#e5c100'),
('Mobile App', 'Build a cross-platform mobile application.', 2, '#3498db'),
('API Integration', 'Integrate third-party APIs into the platform.', 1, '#2ecc71');

INSERT INTO project_members (project_id, user_id, role) VALUES
(1,1,'owner'),(1,2,'member'),(1,3,'member'),
(2,2,'owner'),(2,1,'member'),
(3,1,'owner'),(3,3,'member');

INSERT INTO tasks (project_id, title, description, status, priority, assigned_to, due_date, created_by) VALUES
(1,'Design mockups','Create Figma mockups for all pages.','done','high',3,'2024-12-01',1),
(1,'Setup frontend','Initialize project structure.','in_progress','high',2,'2024-12-10',1),
(1,'Write content','Prepare all text content.','todo','medium',1,'2024-12-15',1),
(1,'SEO optimization','Add meta tags.','review','low',2,'2024-12-20',1),
(2,'Setup React Native','Initialize the mobile app.','done','high',2,'2024-11-20',2),
(2,'Build auth screens','Login and register screens.','in_progress','high',1,'2024-12-05',2),
(2,'Push notifications','Integrate push notification service.','todo','medium',NULL,'2024-12-25',2),
(3,'Research APIs','Identify and document all APIs needed.','done','medium',1,'2024-11-15',1),
(3,'Build wrappers','Create wrapper functions for each API.','in_progress','high',3,'2024-12-10',1);