import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { format } from 'date-fns';
import './Messages.css';

const Messages = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  // Initialisation : charger les conversations
  useEffect(() => {
    fetchConversations();
  }, []);

  // Gestion de la navigation depuis le dashboard (bouton "Contacter")
  useEffect(() => {
    if (location.state?.contactUserId && !loading) {
      const targetId = location.state.contactUserId;
      const existingConv = conversations.find(c => c.other_user_id === targetId);
      
      if (existingConv) {
        setSelectedConversation(existingConv);
      } else {
        // Nouvelle conversation (pas encore de messages)
        const tempConv = {
          other_user_id: targetId,
          first_name: location.state.firstName,
          last_name: location.state.lastName,
          role: location.state.role,
          is_temp: true
        };
        // On évite les doublons si l'effet tourne plusieurs fois
        if (!conversations.some(c => c.other_user_id === targetId)) {
          setConversations(prev => [tempConv, ...prev]);
        }
        setSelectedConversation(tempConv);
      }
    }
  }, [location.state, conversations, loading]);

  // Charger les messages quand une conversation est sélectionnée
  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.other_user_id);
      // Marquer comme lu
      if (selectedConversation.is_read === 0) {
        markAsRead(selectedConversation.other_user_id);
      }
    }
  }, [selectedConversation]);

  // Scroll automatique vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/messages/conversations');
      setConversations(res.data.conversations || []);
    } catch (error) {
      console.error('Erreur chargement conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const res = await api.get(`/messages/${otherUserId}`);
      setMessages(res.data.messages || []);
    } catch (error) {
      console.error('Erreur chargement messages:', error);
    }
  };

  const markAsRead = async (otherUserId) => {
    try {
      await api.put(`/messages/read/${otherUserId}`);
      // Mettre à jour l'état local pour enlever le badge "non lu"
      setConversations(prev => prev.map(c => 
        c.other_user_id === otherUserId ? { ...c, is_read: 1 } : c
      ));
    } catch (error) {
      console.error('Erreur marquage lu:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      const res = await api.post('/messages', {
        receiver_id: selectedConversation.other_user_id,
        content: newMessage
      });

      // Ajouter le message à la liste locale
      setMessages([...messages, res.data.data]);
      setNewMessage('');

      // Mettre à jour la liste des conversations (dernier message)
      fetchConversations();
    } catch (error) {
      alert('Erreur lors de l\'envoi du message');
    }
  };

  if (loading && conversations.length === 0) {
    return <LoadingSpinner size="lg" />;
  }

  return (
    <div className="messages-page">
      {/* Sidebar */}
      <div className="conversations-sidebar">
        <div className="sidebar-header">
          <h3>💬 Discussions</h3>
        </div>
        <div className="conversations-list">
          {conversations.length > 0 ? (
            conversations.map(conv => (
              <div 
                key={conv.other_user_id}
                className={`conversation-item ${selectedConversation?.other_user_id === conv.other_user_id ? 'active' : ''} ${conv.is_read === 0 ? 'unread' : ''}`}
                onClick={() => setSelectedConversation(conv)}
              >
                <div className="avatar-placeholder">
                  {conv.first_name[0]}{conv.last_name[0]}
                </div>
                <div className="conversation-info">
                  <div className="conversation-name">
                    {conv.first_name} {conv.last_name}
                  </div>
                  <div className="conversation-preview">
                    {conv.is_temp ? 'Nouvelle conversation' : conv.last_message}
                  </div>
                </div>
                {conv.is_read === 0 && <div className="unread-dot"></div>}
              </div>
            ))
          ) : (
            <div className="p-md text-center text-secondary">
              Aucune conversation
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="chat-area">
        {selectedConversation ? (
          <>
            <div className="chat-header">
              <div className="avatar-placeholder">
                {selectedConversation.first_name[0]}{selectedConversation.last_name[0]}
              </div>
              <div>
                <h3>{selectedConversation.first_name} {selectedConversation.last_name}</h3>
                <span className="text-xs text-secondary">
                  {selectedConversation.role === 'health_agent' ? 'Agent de Santé' : 
                   selectedConversation.role === 'patient' ? 'Patient' : 'Admin'}
                </span>
              </div>
            </div>

            <div className="messages-container">
              {messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`message-bubble ${msg.sender_id === user.id ? 'message-sent' : 'message-received'}`}
                >
                  {msg.content}
                  <div className="message-time">
                    {format(new Date(msg.created_at), 'HH:mm')}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <input
                type="text"
                className="chat-input"
                placeholder="Écrivez votre message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <Button type="submit" variant="primary" disabled={!newMessage.trim()}>
                Envoyer
              </Button>
            </form>
          </>
        ) : (
          <div className="empty-chat">
            <div className="empty-icon">✉️</div>
            <h3>Sélectionnez une conversation</h3>
            <p>Ou commencez une nouvelle discussion depuis l'annuaire</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
