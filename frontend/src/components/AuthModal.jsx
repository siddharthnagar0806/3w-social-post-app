import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Nav, Spinner } from 'react-bootstrap';
import { authAPI } from '../api';

/**
 * Signup & Login modal supporting the authentication flow:
 * signup -> login -> create post -> view feed.
 */
function AuthModal({ show, initialTab = 'login', onHide, onAuthSuccess }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
    setError('');
  }, [initialTab, show]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response =
        activeTab === 'signup'
          ? await authAPI.signup({ username, email, password })
          : await authAPI.login({ email, password });

      const { token, user } = response.data;
      localStorage.setItem('social_token', token);
      localStorage.setItem('social_user', JSON.stringify(user));

      setUsername('');
      setEmail('');
      setPassword('');
      onAuthSuccess(user);
      onHide();
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="fw-bold fs-5">
          {activeTab === 'signup' ? 'Create Your Account' : 'Welcome Back'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="pt-2">
        <Nav variant="pills" className="nav-justified bg-light p-1 rounded-pill mb-3">
          <Nav.Item>
            <Nav.Link
              active={activeTab === 'login'}
              onClick={() => {
                setActiveTab('login');
                setError('');
              }}
              className="rounded-pill py-1"
            >
              Login
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link
              active={activeTab === 'signup'}
              onClick={() => {
                setActiveTab('signup');
                setError('');
              }}
              className="rounded-pill py-1"
            >
              Sign Up
            </Nav.Link>
          </Nav.Item>
        </Nav>

        {error && (
          <Alert variant="danger" className="py-2 small">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          {activeTab === 'signup' && (
            <Form.Group className="mb-3" controlId="authUsername">
              <Form.Label className="small fw-semibold">Username</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g. siddharth_dev"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                maxLength={30}
              />
            </Form.Group>
          )}

          <Form.Group className="mb-3" controlId="authEmail">
            <Form.Label className="small fw-semibold">Email Address</Form.Label>
            <Form.Control
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="authPassword">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            className="w-100 rounded-pill fw-semibold py-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner size="sm" className="me-2" />
                Please wait...
              </>
            ) : activeTab === 'signup' ? (
              'Sign Up & Continue'
            ) : (
              'Login'
            )}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default AuthModal;
