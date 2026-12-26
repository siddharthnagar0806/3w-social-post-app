import React from 'react';
import { Card, Placeholder } from 'react-bootstrap';

/**
 * Skeleton placeholder cards shown while the initial feed is loading.
 */
function FeedSkeleton({ count = 3 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="tp-card mb-3">
          <Card.Body className="p-3">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Placeholder animation="glow">
                <Placeholder
                  style={{ width: 42, height: 42, borderRadius: '50%' }}
                />
              </Placeholder>
              <div className="flex-grow-1">
                <Placeholder as="div" animation="glow">
                  <Placeholder xs={4} className="rounded" />
                </Placeholder>
                <Placeholder as="div" animation="glow">
                  <Placeholder xs={2} size="sm" className="rounded" />
                </Placeholder>
              </div>
            </div>
            <Placeholder as="p" animation="glow" className="mb-2">
              <Placeholder xs={12} className="rounded" />
              <Placeholder xs={9} className="rounded" />
            </Placeholder>
          </Card.Body>
        </Card>
      ))}
    </>
  );
}

export default FeedSkeleton;
