import React from 'react';
import { Navbar, Container, Button, Badge } from 'react-bootstrap';
import { BoxArrowRight, PersonCircle } from 'react-bootstrap-icons';

/**
 * Dark-themed top header inspired by the TaskPlanet Social page.
 */
function NavbarHeader({ user, onLogout }) {
  return (
    <Navbar sticky="top" className="tp-navbar py-2">
      <Container className="app-shell d-flex justify-content-between align-items-center">
        <Navbar.Brand className="d-flex align-items-center gap-2 mb-0 fw-bold text-white">
          <span className="tp-brand-badge">TP</span>
          <span>
            Social <span className="text-primary fs-6 fw-normal">• TaskPlanet</span>
          </span>
        </Navbar.Brand>

        {user && (
          <div className="d-flex align-items-center gap-2">
            <Badge
              bg="dark"
              className="border border-secondary-subtle d-flex align-items-center gap-1 px-3 py-2 rounded-pill"
            >
              <PersonCircle size={15} className="text-primary" />
              <span>@{user.username}</span>
            </Badge>
            <Button
              variant="outline-light"
              size="sm"
              className="rounded-pill d-flex align-items-center gap-1"
              onClick={onLogout}
            >
              <BoxArrowRight size={14} />
              <span className="d-none d-sm-inline">Logout</span>
            </Button>
          </div>
        )}
      </Container>
    </Navbar>
  );
}

export default NavbarHeader;
