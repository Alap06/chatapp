-- ============================================================
-- Données de test (Seed) pour ChatApp
-- ============================================================

-- Les mots de passe sont tous : Password1!
-- Hash BCrypt: $2a$10$wKxYyYV0uHj7gO5a8c/jOeD.6U.7VwKjA0XwB2.v3L8x1B7X6C5yq

INSERT INTO users (name, username, email, password, avatar, online, created_at) VALUES
('Alice Dupont', 'alice', 'alice@example.com', '$2a$10$wKxYyYV0uHj7gO5a8c/jOeD.6U.7VwKjA0XwB2.v3L8x1B7X6C5yq', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', false, NOW() - INTERVAL '2 days'),
('Bob Martin', 'bob', 'bob@example.com', '$2a$10$wKxYyYV0uHj7gO5a8c/jOeD.6U.7VwKjA0XwB2.v3L8x1B7X6C5yq', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob', false, NOW() - INTERVAL '1 day'),
('Charlie Dubois', 'charlie', 'charlie@example.com', '$2a$10$wKxYyYV0uHj7gO5a8c/jOeD.6U.7VwKjA0XwB2.v3L8x1B7X6C5yq', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie', false, NOW())
ON CONFLICT (username) DO NOTHING;

-- Création d'une conversation entre Alice (ID 1) et Bob (ID 2)
INSERT INTO conversations (user1_id, user2_id, created_at)
SELECT u1.id, u2.id, NOW() - INTERVAL '1 day'
FROM users u1, users u2
WHERE u1.username = 'alice' AND u2.username = 'bob'
ON CONFLICT (user1_id, user2_id) DO NOTHING;

-- Insertion de messages dans la conversation
WITH conv AS (SELECT id FROM conversations WHERE user1_id = (SELECT id FROM users WHERE username = 'alice') AND user2_id = (SELECT id FROM users WHERE username = 'bob'))
INSERT INTO messages (sender_id, receiver_id, conversation_id, content, status, timestamp)
SELECT 
    (SELECT id FROM users WHERE username = 'alice'),
    (SELECT id FROM users WHERE username = 'bob'),
    conv.id,
    'Salut Bob ! Comment tu vas ?',
    'READ',
    NOW() - INTERVAL '1 hour'
FROM conv;

WITH conv AS (SELECT id FROM conversations WHERE user1_id = (SELECT id FROM users WHERE username = 'alice') AND user2_id = (SELECT id FROM users WHERE username = 'bob'))
INSERT INTO messages (sender_id, receiver_id, conversation_id, content, status, timestamp)
SELECT 
    (SELECT id FROM users WHERE username = 'bob'),
    (SELECT id FROM users WHERE username = 'alice'),
    conv.id,
    'Coucou Alice ! Ça va super et toi ? Je viens de tester la nouvelle app.',
    'READ',
    NOW() - INTERVAL '55 minutes'
FROM conv;

WITH conv AS (SELECT id FROM conversations WHERE user1_id = (SELECT id FROM users WHERE username = 'alice') AND user2_id = (SELECT id FROM users WHERE username = 'bob'))
INSERT INTO messages (sender_id, receiver_id, conversation_id, content, status, timestamp)
SELECT 
    (SELECT id FROM users WHERE username = 'alice'),
    (SELECT id FROM users WHERE username = 'bob'),
    conv.id,
    'Pareil ! Le design est vraiment sympa avec le glassmorphism.',
    'DELIVERED',
    NOW() - INTERVAL '10 minutes'
FROM conv;

-- Mise à jour du dernier message de la conversation
UPDATE conversations c
SET last_message_id = (
    SELECT id FROM messages m WHERE m.conversation_id = c.id ORDER BY timestamp DESC LIMIT 1
)
WHERE c.user1_id = (SELECT id FROM users WHERE username = 'alice') 
  AND c.user2_id = (SELECT id FROM users WHERE username = 'bob');
