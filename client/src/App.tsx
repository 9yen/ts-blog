import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

type Comment = {
  _id: string
  author: string
  body: string
  createdAt: string
}

type Post = {
  _id: string
  title: string
  excerpt: string
  content: string
  imageUrl?: string
  category: string
  tags: string[]
  likes: number
  comments: Comment[]
  createdAt: string
}

type Category = {
  name: string
  count: number
}

type Weather = {
  locationName: string
  temperature: number
  apparentTemperature: number
  windSpeed: number
  summary: string
  observedAt: string
}

type DraftPost = {
  title: string
  excerpt: string
  content: string
  imageUrl: string
  category: string
  tags: string
}

const emptyDraft: DraftPost = {
  title: '',
  excerpt: '',
  content: '',
  imageUrl: '',
  category: 'Life',
  tags: '',
}

async function fetchPosts(search: string, selectedCategory: string) {
  const params = new URLSearchParams()

  if (search.trim()) params.set('search', search.trim())
  if (selectedCategory !== 'All') params.set('category', selectedCategory)

  const response = await fetch(`${API_BASE}/posts?${params.toString()}`)
  return (await response.json()) as Post[]
}

async function fetchCategories() {
  const response = await fetch(`${API_BASE}/categories`)
  return (await response.json()) as Category[]
}

async function fetchWeather() {
  const response = await fetch(`${API_BASE}/weather`)
  return (await response.json()) as Weather | null
}

function App() {
  const [posts, setPosts] = useState<Post[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [weather, setWeather] = useState<Weather | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<DraftPost>(emptyDraft)
  const [commentDrafts, setCommentDrafts] = useState<Record<string, { author: string; body: string }>>({})
  const [status, setStatus] = useState('Loading journal...')

  const photoCount = useMemo(() => posts.filter((post) => post.imageUrl).length, [posts])
  const totalLikes = useMemo(() => posts.reduce((total, post) => total + post.likes, 0), [posts])

  useEffect(() => {
    Promise.all([fetchCategories(), fetchWeather()])
      .then(([categoryData, weatherData]) => {
        setCategories(categoryData)
        setWeather(weatherData)
        setStatus('Ready')
      })
      .catch(() => setStatus('Start the API server and MongoDB to load your blog.'))
  }, [])

  useEffect(() => {
    fetchPosts(search, selectedCategory)
      .then(setPosts)
      .catch(() => setStatus('Could not refresh posts.'))
  }, [search, selectedCategory])

  function updateDraft(field: keyof DraftPost, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function attachImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setStatus('Please choose an image file.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => updateDraft('imageUrl', String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  async function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('Saving post...')

    const response = await fetch(`${API_BASE}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    })

    if (!response.ok) {
      setStatus('Could not save that post.')
      return
    }

    setDraft(emptyDraft)
    const [postData, categoryData] = await Promise.all([
      fetchPosts(search, selectedCategory),
      fetchCategories(),
    ])
    setPosts(postData)
    setCategories(categoryData)
    setStatus('Post saved')
  }

  async function likePost(postId: string) {
    const response = await fetch(`${API_BASE}/posts/${postId}/like`, { method: 'PATCH' })
    const updatedPost = (await response.json()) as Post
    setPosts((current) => current.map((post) => (post._id === updatedPost._id ? updatedPost : post)))
  }

  async function addComment(postId: string) {
    const currentComment = commentDrafts[postId] || { author: '', body: '' }

    if (!currentComment.body.trim()) return

    const response = await fetch(`${API_BASE}/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentComment),
    })
    const updatedPost = (await response.json()) as Post
    setPosts((current) => current.map((post) => (post._id === updatedPost._id ? updatedPost : post)))
    setCommentDrafts((current) => ({ ...current, [postId]: { author: '', body: '' } }))
  }

  async function syncWeather() {
    setStatus('Syncing Auckland weather...')
    try {
      const response = await fetch(`${API_BASE}/weather/sync`, { method: 'POST' })
      const data = (await response.json()) as Weather
      setWeather(data)
      setStatus('Weather synced')
    } catch {
      setStatus('Weather sync failed. Check that the API server is running.')
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Life archive</p>
          <h1>Auckland Days</h1>
          <p>Photos, tiny details, weather, comments, and the ordinary pieces worth keeping.</p>
        </div>
        <div className="hero-weather">
          <span>{weather?.locationName || 'Auckland, New Zealand'}</span>
          <strong>{weather ? `${Math.round(weather.temperature)}°C` : '--°C'}</strong>
          <p>{weather ? weather.summary : 'Weather sync pending'}</p>
          <button type="button" onClick={syncWeather}>Refresh</button>
        </div>
      </section>

      <section className="studio">
        <form className="composer" onSubmit={createPost}>
          <div className="composer-head">
            <div>
              <p className="eyebrow">New memory</p>
              <h2>Write today</h2>
            </div>
            <button type="submit">Publish</button>
          </div>

          <div className="composer-grid">
            <label>
              <span>Title</span>
              <input required value={draft.title} onChange={(event) => updateDraft('title', event.target.value)} />
            </label>
            <label>
              <span>Category</span>
              <input required value={draft.category} onChange={(event) => updateDraft('category', event.target.value)} />
            </label>
            <label className="wide">
              <span>Short note</span>
              <input required value={draft.excerpt} onChange={(event) => updateDraft('excerpt', event.target.value)} />
            </label>
            <label className="wide">
              <span>Photo URL</span>
              <input
                placeholder="Paste an image link, or choose a local image below"
                value={draft.imageUrl}
                onChange={(event) => updateDraft('imageUrl', event.target.value)}
              />
            </label>
            <label className="wide">
              <span>Choose photo</span>
              <input type="file" accept="image/*" onChange={attachImage} />
            </label>
            {draft.imageUrl && (
              <figure className="preview wide">
                <img src={draft.imageUrl} alt="Selected post preview" />
              </figure>
            )}
            <label className="wide">
              <span>Story</span>
              <textarea required value={draft.content} onChange={(event) => updateDraft('content', event.target.value)} />
            </label>
            <label className="wide">
              <span>Tags</span>
              <input
                placeholder="coffee, beach, friends"
                value={draft.tags}
                onChange={(event) => updateDraft('tags', event.target.value)}
              />
            </label>
          </div>
        </form>

        <aside className="side-panel">
          <div>
            <p className="eyebrow">Archive</p>
            <div className="metric-row">
              <strong>{posts.length}</strong>
              <span>posts</span>
            </div>
            <div className="metric-row">
              <strong>{photoCount}</strong>
              <span>photos</span>
            </div>
            <div className="metric-row">
              <strong>{totalLikes}</strong>
              <span>likes</span>
            </div>
          </div>
          {weather && (
            <div className="weather-detail">
              <strong>Feels like {Math.round(weather.apparentTemperature)}°C</strong>
              <span>Wind {Math.round(weather.windSpeed)} km/h</span>
              <small>Updated {new Date(weather.observedAt).toLocaleTimeString()}</small>
            </div>
          )}
        </aside>
      </section>

      <section className="browser-bar">
        <input
          aria-label="Search posts"
          placeholder="Search stories, titles, tags..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="chips" aria-label="Categories">
          <button
            type="button"
            className={selectedCategory === 'All' ? 'active' : ''}
            onClick={() => setSelectedCategory('All')}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category.name}
              className={selectedCategory === category.name ? 'active' : ''}
              onClick={() => setSelectedCategory(category.name)}
            >
              {category.name} {category.count}
            </button>
          ))}
        </div>
      </section>

      <p className="status">{status}</p>

      <section className="feed">
        {posts.length === 0 ? (
          <article className="empty-state">
            <h2>Start with one photo or one sentence.</h2>
            <p>Your posts will collect here as a calm visual timeline.</p>
          </article>
        ) : (
          posts.map((post) => {
            const currentComment = commentDrafts[post._id] || { author: '', body: '' }

            return (
              <article className="post-card" key={post._id}>
                {post.imageUrl && <img className="post-image" src={post.imageUrl} alt={post.title} />}
                <div className="post-body">
                  <header>
                    <p className="meta">
                      {post.category} / {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                    <h2>{post.title}</h2>
                  </header>
                  <p className="excerpt">{post.excerpt}</p>
                  <p>{post.content}</p>
                  <div className="tag-row">
                    {post.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="actions">
                    <button type="button" onClick={() => likePost(post._id)}>Like {post.likes}</button>
                    <span>{post.comments.length} comments</span>
                  </div>
                  <section className="comments">
                    {post.comments.map((comment) => (
                      <p key={comment._id}>
                        <strong>{comment.author}</strong> {comment.body}
                      </p>
                    ))}
                    <div className="comment-form">
                      <input
                        placeholder="Name"
                        value={currentComment.author}
                        onChange={(event) =>
                          setCommentDrafts({
                            ...commentDrafts,
                            [post._id]: { ...currentComment, author: event.target.value },
                          })
                        }
                      />
                      <input
                        placeholder="Leave a comment"
                        value={currentComment.body}
                        onChange={(event) =>
                          setCommentDrafts({
                            ...commentDrafts,
                            [post._id]: { ...currentComment, body: event.target.value },
                          })
                        }
                      />
                      <button type="button" onClick={() => addComment(post._id)}>Send</button>
                    </div>
                  </section>
                </div>
              </article>
            )
          })
        )}
      </section>
    </main>
  )
}

export default App
