import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Container,
  Row,
  Col,
  Button,
  Form,
  Spinner,
  Alert,
  Card,
  Toast,
  ToastContainer,
} from 'react-bootstrap';
import { Search } from 'react-bootstrap-icons';
import NavbarHeader from './components/NavbarHeader';
import AuthScreen from './components/AuthScreen';
import CreatePostCard from './components/CreatePostCard';
import PostCard from './components/PostCard';
import BottomNav from './components/BottomNav';
import ProfileSidebar from './components/ProfileSidebar';
import FeedSkeleton from './components/FeedSkeleton';
import { postsAPI, authAPI } from './api';

const PAGE_LIMIT = 10;

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('social_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [posts, setPosts] = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'liked' | 'commented'
  const [toast, setToast] = useState({ show: false, message: '', variant: 'dark' });

  const loadMoreRef = useRef(null);

  const showToast = useCallback((message, variant = 'dark') => {
    setToast({ show: true, message, variant });
  }, []);

  // Verify saved JWT on startup
  useEffect(() => {
    const token = localStorage.getItem('social_token');
    if (!token) return;

    authAPI
      .me()
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('social_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('social_token');
        localStorage.removeItem('social_user');
        setUser(null);
      });
  }, []);

  const fetchPosts = useCallback(async (cursor = null, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoadingFeed(true);
    }
    setFeedError('');

    try {
      const res = await postsAPI.getFeed(cursor, PAGE_LIMIT);
      const { posts: fetchedPosts, pagination } = res.data;

      setPosts((prev) => (append ? [...prev, ...fetchedPosts] : fetchedPosts));
      setTotalPosts(pagination.totalPosts);
      setNextCursor(pagination.nextCursor);
      setHasMore(pagination.hasMore);
    } catch {
      setFeedError('Unable to load the feed right now. Please try again.');
    } finally {
      setLoadingFeed(false);
      setLoadingMore(false);
    }
  }, []);

  // Fetch public feed only after user is authenticated
  useEffect(() => {
    if (user) {
      fetchPosts(null, false);
    } else {
      setPosts([]);
      setTotalPosts(0);
      setNextCursor(null);
      setHasMore(false);
    }
  }, [user, fetchPosts]);

  // Automatic infinite scroll using IntersectionObserver for cursor pagination
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!user || !target || !hasMore || loadingMore || loadingFeed) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPosts(nextCursor, true);
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [user, hasMore, loadingMore, loadingFeed, nextCursor, fetchPosts]);

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    showToast(`Welcome, @${loggedInUser.username}!`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('social_token');
    localStorage.removeItem('social_user');
    setUser(null);
    showToast('Logged out successfully.');
  };

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setTotalPosts((prev) => prev + 1);
    showToast('Post published!', 'success');
  };

  // Instant UI update for likes (optimistic update + server sync)
  const handleToggleLike = async (postId) => {
    const previousPosts = posts;
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) return post;
        const alreadyLiked = post.likes.some(
          (l) => l.userId === user.id || l.username === user.username
        );
        const updatedLikes = alreadyLiked
          ? post.likes.filter((l) => l.userId !== user.id && l.username !== user.username)
          : [...post.likes, { userId: user.id, username: user.username }];
        return { ...post, likes: updatedLikes };
      })
    );

    try {
      const res = await postsAPI.toggleLike(postId);
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data.post : p)));
    } catch {
      setPosts(previousPosts);
      showToast('Could not update like. Please try again.', 'danger');
    }
  };

  // Instant UI update for comments (optimistic update + server sync)
  const handleAddComment = async (postId, text) => {
    const previousPosts = posts;
    const optimisticComment = {
      _id: `temp-${Date.now()}`,
      userId: user.id,
      username: user.username,
      text,
      createdAt: new Date().toISOString(),
    };

    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId
          ? { ...post, comments: [...post.comments, optimisticComment] }
          : post
      )
    );

    try {
      const res = await postsAPI.addComment(postId, text);
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.data.post : p)));
    } catch {
      setPosts(previousPosts);
      showToast('Could not add comment. Please try again.', 'danger');
    }
  };

  const handleDeletePost = async (postId) => {
    const previousPosts = posts;
    setPosts((prev) => prev.filter((p) => p._id !== postId));
    setTotalPosts((prev) => Math.max(0, prev - 1));

    try {
      await postsAPI.deletePost(postId);
      showToast('Post deleted.');
    } catch {
      setPosts(previousPosts);
      setTotalPosts((prev) => prev + 1);
      showToast('Could not delete post.', 'danger');
    }
  };

  // Apply search & TaskPlanet-style feed filter pills
  const displayedPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    let list = query
      ? posts.filter(
          (p) =>
            p.username.toLowerCase().includes(query) ||
            (p.text && p.text.toLowerCase().includes(query))
        )
      : [...posts];

    if (activeFilter === 'liked') {
      list.sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
    } else if (activeFilter === 'commented') {
      list.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
    }

    return list;
  }, [posts, searchQuery, activeFilter]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const focusCreatePost = () => {
    const el = document.getElementById('create-post-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <NavbarHeader user={user} onLogout={handleLogout} />

      <Container className="app-shell py-3">
        {!user ? (
          <AuthScreen onAuthSuccess={handleAuthSuccess} />
        ) : (
          <Row className="g-4 justify-content-center">
            {/* Desktop Left Sidebar */}
            <Col lg={4} className="d-none d-lg-block">
              <ProfileSidebar
                user={user}
                totalPosts={totalPosts}
                onLogout={handleLogout}
              />
            </Col>

            {/* Main TaskPlanet-inspired Social Feed */}
            <Col xs={12} lg={8}>
              <div className="feed-container">
                {/* Search Bar */}
                <div className="d-flex align-items-center gap-2 mb-3">
                  <Form.Control
                    type="search"
                    placeholder="Search users, posts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="tp-input rounded-pill px-3 py-2"
                  />
                  <button
                    type="button"
                    className="tp-search-btn"
                    aria-label="Search posts"
                    onClick={() => {}}
                  >
                    <Search size={16} />
                  </button>
                </div>

                <CreatePostCard user={user} onPostCreated={handlePostCreated} />

                {/* Filter Pills Row */}
                <div className="d-flex gap-2 overflow-auto pb-2 mb-2">
                  <button
                    type="button"
                    className={`tp-filter-pill ${activeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('all')}
                  >
                    All Post
                  </button>
                  <button
                    type="button"
                    className={`tp-filter-pill ${activeFilter === 'liked' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('liked')}
                  >
                    Most Liked
                  </button>
                  <button
                    type="button"
                    className={`tp-filter-pill ${activeFilter === 'commented' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('commented')}
                  >
                    Most Commented
                  </button>
                </div>

                {feedError && (
                  <Alert
                    variant="danger"
                    className="d-flex justify-content-between align-items-center"
                  >
                    <span>{feedError}</span>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => fetchPosts(null, false)}
                    >
                      Retry
                    </Button>
                  </Alert>
                )}

                {loadingFeed ? (
                  <FeedSkeleton count={3} />
                ) : displayedPosts.length === 0 ? (
                  <Card className="tp-card text-center py-5">
                    <Card.Body>
                      <h6 className="fw-bold mb-1">No posts found</h6>
                      <p className="text-muted-tp small mb-0">
                        {searchQuery
                          ? 'Try a different search term.'
                          : 'Be the first one to share something on the feed!'}
                      </p>
                    </Card.Body>
                  </Card>
                ) : (
                  <>
                    {displayedPosts.map((post) => (
                      <PostCard
                        key={post._id}
                        post={post}
                        currentUser={user}
                        onToggleLike={handleToggleLike}
                        onAddComment={handleAddComment}
                        onDeletePost={handleDeletePost}
                      />
                    ))}

                    {hasMore && !searchQuery && (
                      <div ref={loadMoreRef} className="text-center my-3">
                        <Button
                          variant="outline-primary"
                          className="rounded-pill px-4"
                          onClick={() => fetchPosts(nextCursor, true)}
                          disabled={loadingMore}
                        >
                          {loadingMore ? (
                            <>
                              <Spinner size="sm" className="me-2" />
                              Loading more posts...
                            </>
                          ) : (
                            'Load More Posts'
                          )}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </Col>
          </Row>
        )}
      </Container>

      <BottomNav
        user={user}
        onScrollTop={scrollToTop}
        onFocusCreate={focusCreatePost}
        onLogout={handleLogout}
      />

      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 1050 }}>
        <Toast
          bg={toast.variant}
          show={toast.show}
          onClose={() => setToast((prev) => ({ ...prev, show: false }))}
          delay={2600}
          autohide
        >
          <Toast.Body className="text-white fw-medium">{toast.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
}

export default App;
