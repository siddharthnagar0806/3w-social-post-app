import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { PeopleFill, ChatSquareHeartFill } from 'react-bootstrap-icons';
import UserAvatar from './UserAvatar';

/**
 * Desktop sidebar card displaying logged-in user info and community feed stats.
 */
function ProfileSidebar({ user, totalPosts, onLogout }) {
  return (
    <div className="sticky-top" style={{ top: '72px' }}>
      <Card className="tp-card mb-3">
        <Card.Body className="p-3">
          <div className="d-flex flex-column align-items-center text-center">
            <UserAvatar username={user.username} />
            <h6 className="fw-bold mt-2 mb-0">@{user.username}</h6>
            <small className="text-muted-tp mb-3">{user.email}</small>
            <Button
              variant="outline-light"
              size="sm"
              className="rounded-pill w-100"
              onClick={onLogout}
            >
              Logout
            </Button>
          </div>
        </Card.Body>
      </Card>

      <Card className="tp-card">
        <Card.Body className="p-3">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="small fw-semibold text-muted-tp d-flex align-items-center gap-1">
              <PeopleFill size={14} className="text-primary" />
              Public Feed
            </span>
            <Badge bg="primary" pill>
              Live
            </Badge>
          </div>
          <div className="d-flex align-items-center gap-2">
            <ChatSquareHeartFill size={18} className="text-primary" />
            <div>
              <div className="fw-bold lh-1">{totalPosts}</div>
              <small className="text-muted-tp">Total community posts</small>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default ProfileSidebar;
