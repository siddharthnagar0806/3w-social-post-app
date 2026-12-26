import React, { useState } from 'react';
import { Card, Button, Form, Modal, ListGroup } from 'react-bootstrap';
import { Heart, HeartFill, ChatDots, Trash, Send } from 'react-bootstrap-icons';
import UserAvatar from './UserAvatar';
import { formatTimeAgo } from '../utils/formatTime';

/**
 * Individual feed post card with instant like toggle, comments section,
 * and modal showing usernames of everyone who liked the post.
 */
function PostCard({
  post,
  currentUser,
  onToggleLike,
  onAddComment,
  onDeletePost,
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showLikesModal, setShowLikesModal] = useState(false);

  const likes = post.likes || [];
  const comments = post.comments || [];

  const isLikedByMe = currentUser
    ? likes.some((like) => like.userId === currentUser.id || like.username === currentUser.username)
    : false;

  const isOwner = currentUser && post.userId === currentUser.id;

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post._id, trimmed);
    setCommentText('');
    setShowComments(true);
  };

  return (
    <>
      <Card className="tp-card mb-3">
        <Card.Body className="p-3">
          {/* Post Header */}
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="d-flex align-items-center gap-2">
              <UserAvatar username={post.username} />
              <div>
                <div className="fw-bold lh-sm">@{post.username}</div>
                <small className="text-muted-tp">{formatTimeAgo(post.createdAt)}</small>
              </div>
            </div>

            {isOwner && (
              <Button
                variant="link"
                size="sm"
                className="text-muted-tp p-1"
                onClick={() => onDeletePost(post._id)}
                title="Delete post"
              >
                <Trash size={15} />
              </Button>
            )}
          </div>

          {/* Post Content */}
          {post.text && (
            <p className="mb-2" style={{ whiteSpace: 'pre-wrap' }}>
              {post.text}
            </p>
          )}

          {post.image && (
            <div className="tp-post-image-wrap mb-2">
              <img
                src={post.image}
                alt="Post attachment"
                className="tp-post-image"
                loading="lazy"
              />
            </div>
          )}

          {/* Counts Row */}
          <div
            className="d-flex justify-content-between align-items-center text-muted-tp small py-1"
            style={{ borderBottom: '1px solid var(--tp-border)' }}
          >
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none text-muted-tp p-0"
              onClick={() => likes.length > 0 && setShowLikesModal(true)}
            >
              {likes.length} {likes.length === 1 ? 'like' : 'likes'}
            </button>

            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none text-muted-tp p-0"
              onClick={() => setShowComments((prev) => !prev)}
            >
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="d-flex gap-2 pt-2">
            <Button
              variant="dark"
              className={`flex-grow-1 tp-action-btn d-flex align-items-center justify-content-center gap-2 ${
                isLikedByMe ? 'liked' : ''
              }`}
              onClick={() => onToggleLike(post._id)}
            >
              {isLikedByMe ? <HeartFill size={16} /> : <Heart size={16} />}
              <span>{isLikedByMe ? 'Liked' : 'Like'}</span>
            </Button>

            <Button
              variant="dark"
              className="flex-grow-1 tp-action-btn d-flex align-items-center justify-content-center gap-2"
              onClick={() => setShowComments((prev) => !prev)}
            >
              <ChatDots size={16} />
              <span>Comment</span>
            </Button>
          </div>

          {/* Expandable Comments Section */}
          {showComments && (
            <div className="mt-3 pt-2" style={{ borderTop: '1px solid var(--tp-border)' }}>
              <Form onSubmit={handleCommentSubmit} className="d-flex gap-2 mb-3">
                <Form.Control
                  type="text"
                  size="sm"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="tp-input rounded-pill px-3"
                  maxLength={500}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="rounded-pill px-3 d-flex align-items-center"
                  disabled={!commentText.trim()}
                >
                  <Send size={13} />
                </Button>
              </Form>

              {comments.length === 0 ? (
                <p className="text-muted-tp small mb-0 text-center">
                  No comments yet. Be the first to comment!
                </p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {comments.map((comment, idx) => (
                    <div key={comment._id || idx} className="d-flex gap-2 align-items-start">
                      <UserAvatar username={comment.username} size="sm" />
                      <div className="tp-comment-box flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="fw-semibold small">@{comment.username}</span>
                          <span className="text-muted-tp" style={{ fontSize: '0.72rem' }}>
                            {formatTimeAgo(comment.createdAt)}
                          </span>
                        </div>
                        <div className="small mt-1">{comment.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Modal showing usernames of everyone who liked this post */}
      <Modal
        show={showLikesModal}
        onHide={() => setShowLikesModal(false)}
        centered
        size="sm"
        className="tp-modal"
      >
        <Modal.Header closeButton className="py-2 border-secondary-subtle">
          <Modal.Title className="fs-6 fw-bold">Liked by ({likes.length})</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <ListGroup variant="flush" className="tp-list-dark">
            {likes.map((like, idx) => (
              <ListGroup.Item key={like.userId || idx} className="d-flex align-items-center gap-2">
                <UserAvatar username={like.username} size="sm" />
                <span className="fw-medium">@{like.username}</span>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default PostCard;
