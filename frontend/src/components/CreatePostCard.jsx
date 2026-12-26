import React, { useState, useRef } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { CameraFill, Link45deg, XCircleFill, SendFill } from 'react-bootstrap-icons';
import { postsAPI } from '../api';

/**
 * Create Post card styled after TaskPlanet's Social Page composer.
 * Supports text, image (file upload or URL), or both.
 */
function CreatePostCard({ user, onPostCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError('Image must be smaller than 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image.trim()) {
      setError('Write something or attach an image to post.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const response = await postsAPI.createPost({
        text: text.trim(),
        image: image.trim(),
      });
      onPostCreated(response.data.post);
      setText('');
      clearImage();
      setShowUrlInput(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="tp-card mb-3" id="create-post-section">
      <Card.Body className="p-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="fw-bold mb-0">Create Post</h6>
          <span className="tp-filter-pill active py-1 px-3" style={{ fontSize: '0.78rem' }}>
            All Posts
          </span>
        </div>

        <Form onSubmit={handleSubmit}>
          <Form.Control
            as="textarea"
            rows={2}
            placeholder={`What's on your mind, ${user.username}?`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="tp-input rounded-3 mb-2"
            style={{ resize: 'none' }}
            maxLength={2000}
          />

          {showUrlInput && (
            <Form.Control
              type="url"
              size="sm"
              placeholder="Paste an image URL (https://...)"
              value={image.startsWith('data:') ? '' : image}
              onChange={(e) => setImage(e.target.value)}
              className="tp-input mb-2"
            />
          )}

          {image && (
            <div className="position-relative tp-post-image-wrap mb-2">
              <img src={image} alt="Post preview" className="tp-post-image" />
              <Button
                variant="dark"
                size="sm"
                className="position-absolute top-0 end-0 m-2 rounded-circle p-1 lh-1"
                onClick={clearImage}
                title="Remove image"
              >
                <XCircleFill size={16} />
              </Button>
            </div>
          )}

          {error && (
            <Alert variant="danger" className="py-2 small mb-2">
              {error}
            </Alert>
          )}

          <div
            className="d-flex justify-content-between align-items-center pt-2 mt-1"
            style={{ borderTop: '1px solid var(--tp-border)' }}
          >
            <div className="d-flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="d-none"
                onChange={handleFileChange}
              />
              <Button
                type="button"
                variant="link"
                size="sm"
                className="text-decoration-none text-primary d-flex align-items-center gap-1 px-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <CameraFill size={17} />
                <span>Photo</span>
              </Button>

              <Button
                type="button"
                variant="link"
                size="sm"
                className="text-decoration-none text-info d-flex align-items-center gap-1 px-2"
                onClick={() => setShowUrlInput((prev) => !prev)}
              >
                <Link45deg size={19} />
                <span>Image URL</span>
              </Button>
            </div>

            <div className="d-flex align-items-center gap-2">
              {text.length > 0 && (
                <small className="text-muted-tp">{text.length}/2000</small>
              )}
              <Button
                type="submit"
                variant="light"
                size="sm"
                className="rounded-3 px-3 d-flex align-items-center gap-1 fw-semibold"
                disabled={submitting || (!text.trim() && !image.trim())}
              >
                {submitting ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <SendFill size={12} />
                    <span>Post</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default CreatePostCard;
