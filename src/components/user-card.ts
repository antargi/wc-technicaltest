import './app-card';
import './user-info';
import type { User } from '../types/types';

export class UserCard extends HTMLElement {
  private user: User | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  set data(user: User | null) {
    this.user = user;
    this.render();
  }

  private render() {
    if (!this.shadowRoot) return;

    if (!this.user) {
      this.shadowRoot.innerHTML = `
        <div></div>
      `;
      return;
    }

    const displayName = this.user.name ?? this.user.username;
    const bio = this.user.bio ?? 'This profile has no bio';
    const profileUrl = this.user.htmlUrl;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }

        .card {
          background: #f5f7fb;
          color: #10203a;
          border-radius: 1.25rem;
          padding: 1.5rem;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.14);
          box-sizing: border-box;
          min-height: 100%;
        }

        .title {
          margin: 0 0 1rem;
          color: #2563eb;
          font-size: 1.8rem;
        }

        .profile {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1rem;
        }

        .avatar {
          width: 8rem;
          height: 8rem;
          border-radius: 50%;
          object-fit: cover;
          border: 4px solid rgba(37, 99, 235, 0.2);
          box-shadow: 0 8px 18px rgba(0, 0, 0, 0.18);
        }

        .name {
          margin: 0;
          color: #1d4ed8;
          font-size: 1.8rem;
        }

        .username {
          margin: 0;
          color: #64748b;
          font-size: 1rem;
          font-weight: 600;
        }

        .bio {
          margin: 0;
          color: #475569;
          line-height: 1.5;
          max-width: 26rem;
        }

        .stats {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        .badge {
          background: rgba(37, 99, 235, 0.12);
          color: #1d4ed8;
          border-radius: 999px;
          padding: 0.55rem 0.9rem;
          font-weight: 700;
        }

        .link {
          display: inline-block;
          margin-top: 0.5rem;
          background: #2563eb;
          color: white;
          text-decoration: none;
          padding: 0.85rem 1.1rem;
          border-radius: 0.9rem;
          font-weight: 700;
        }

        .link:focus {
          outline: 3px solid rgba(37, 99, 235, 0.3);
          outline-offset: 3px;
        }
      </style>

      <article class="card">

        <div class="profile">
          <img class="avatar" src="${this.user.avatarUrl}" alt="Avatar of ${displayName}" />
          <div>
            <h3 class="name">${displayName}</h3>
            <p class="username">@${this.user.username}</p>
          </div>

          <p class="bio">${bio}</p>

          <div class="stats">
            <span class="badge">Repos: ${this.user.publicRepos}</span>
            <span class="badge">Followers: ${this.user.followers}</span>
          </div>

          <a
            class="link"
            href="${profileUrl}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Go to profile
          </a>
        </div>
      </article>
    `;
  }
}

if (!customElements.get('user-card')) {
  customElements.define('user-card', UserCard);
} 
