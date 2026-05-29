CREATE DATABASE IF NOT EXISTS socialmedia_db;
USE socialmedia_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  bio TEXT DEFAULT NULL,
  avatar VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_like (post_id, user_id),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE followers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  follower_id INT NOT NULL,
  following_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_follow (follower_id, following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed users
INSERT INTO users (name, username, email, password, bio, avatar) VALUES
('Alice Martin', 'alice', 'alice@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Love photography and travel.', 'https://i.pravatar.cc/150?img=1'),
('Bob Smith', 'bob', 'bob@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Developer and coffee lover.', 'https://i.pravatar.cc/150?img=2'),
('Clara Diaz', 'clara', 'clara@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Designer & artist.', 'https://i.pravatar.cc/150?img=3');

-- Seed posts
INSERT INTO posts (user_id, content, image_url) VALUES
(1, 'Just arrived in Paris! The Eiffel Tower is breathtaking.', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600'),
(2, 'Finished my new open source project. Check it out on GitHub!', NULL),
(3, 'Working on a new UI design system. Exciting times ahead!', 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600'),
(1, 'Morning coffee and code. The perfect combo.', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600'),
(2, 'Just learned about WebSockets. Real-time apps are so cool!', NULL);

-- Seed comments
INSERT INTO comments (post_id, user_id, content) VALUES
(1, 2, 'Amazing! I love Paris.'),
(1, 3, 'Great photo! Have fun!'),
(2, 1, 'Congrats Bob! Will check it out.'),
(3, 2, 'Looks beautiful Clara!');

-- Seed likes
INSERT INTO likes (post_id, user_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 1), (3, 2), (4, 2), (4, 3);

-- Seed followers
INSERT INTO followers (follower_id, following_id) VALUES
(1, 2), (1, 3), (2, 1), (3, 1), (3, 2);