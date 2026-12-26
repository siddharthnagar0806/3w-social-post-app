import React from 'react';
import { Globe2, PlusSquareFill, BoxArrowRight } from 'react-bootstrap-icons';

/**
 * Mobile bottom navigation bar inspired by the TaskPlanet app layout.
 */
function BottomNav({ user, onScrollTop, onFocusCreate, onLogout }) {
  if (!user) return null;

  return (
    <nav className="tp-bottom-nav d-md-none">
      <div className="d-flex justify-content-around align-items-center py-1">
        <button
          type="button"
          className="tp-bottom-nav-btn active"
          onClick={onScrollTop}
        >
          <Globe2 size={19} />
          <span>Social</span>
        </button>

        <button
          type="button"
          className="tp-bottom-nav-btn"
          onClick={onFocusCreate}
        >
          <PlusSquareFill size={19} />
          <span>Create</span>
        </button>

        <button
          type="button"
          className="tp-bottom-nav-btn"
          onClick={onLogout}
        >
          <BoxArrowRight size={19} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default BottomNav;
