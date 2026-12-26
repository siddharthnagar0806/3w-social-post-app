import React, { useState } from 'react';
import { Card, Form, Button, Alert, Nav, Spinner } from 'react-bootstrap';
import { authAPI } from '../api';

/**
 * Full-page Login / Sign Up screen shown when the user is not authenticated,
 * enforcing the `signup -> login -> create post -> view feed` flow.
 */
function AuthScreen({ onAuthSuccess }) {
  const [activeTab, setActiveTab] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <Card className="tp-card w-100" style={{ maxWidth: '430px' }}>
        <Card.Body className="p-4">
          <div className="text-center mb-3">
            <div className="tp-brand-badge mx-auto mb-2" style={{ width: 46, height: 46, fontSize: '1.15rem' }}>
              TP
            </div>
            <h4 className="fw-bold mb-1">
              TaskPlanet <span className="text-primary">Social</span>
            </h4>
            <p className="text-muted-tp small mb-0">
              {activeTab === 'signup'
                ? 'Create an account to post, like, and comment.'
                : 'Log in to access the social feed and share posts.'}
            </p>
          </div>

          <Nav
            variant="pills"
            className="nav-justified p-1 rounded-pill mb-3"
            style={{ backgroundColor: '#0e1525', border: '1px solid var(--tp-border)' }}
          >
            <Nav.Item>
              <Nav.Link
                active={activeTab === 'login'}
                onClick={() => {
                  setActiveTab('login');
                  setError('');
                }}
                className="rounded-pill py-1 text-white"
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
                className="rounded-pill py-1 text-white"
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
              <Form.Group className="mb-3" controlId="authScreenUsername">
                <Form.Label className="small fw-semibold">Username</Form.Label>
                <Form.Control
                  type="text"
                  className="tp-input rounded-3"
                  placeholder="e.g. siddharth_dev"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                  maxLength={30}
                />
              </Form.Group>
            )}

            <Form.Group className="mb-3" controlId="authScreenEmail">
              <Form.Label className="small fw-semibold">Email Address</Form.Label>
              <Form.Control
                type="email"
                className="tp-input rounded-3"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="authScreenPassword">
              <Form.Label className="small fw-semibold">Password</Form.Label>
              <Form.Control
                type="password"
                className="tp-input rounded-3"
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
                'Create Account'
              ) : (
                'Login to Social Feed'
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

export default AuthScreen;
