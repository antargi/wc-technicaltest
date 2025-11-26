import type { User } from '../types/types';

export class UserInfo extends HTMLElement {
  user?: User;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set data(user: User) {
    this.user = user;
    this.render();
  }

  render() {
    if (!this.shadowRoot || !this.user) {
      this.shadowRoot!.innerHTML = '';
      return;
    }

    const { avatarUrl, name, bio, publicRepos, htmlUrl } = this.user;
    
    console.log('UserInfo render - datos recibidos:', {
      avatarUrl,
      name,
      bio,
      publicRepos,
      htmlUrl
    });

    this.shadowRoot.innerHTML = `
      <style>
        .user-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding-top: 1.5rem;
          padding-botton: 1.5rem;
          color: var(--color-light);
          text-align: center;
          width: 100%;
        }

        .picture {
          width: var(--user-image-size, 5rem);
          height: var(--user-image-size, 5rem);
          border-radius: 50%;
          object-fit: cover;
          box-shadow: 0 0.25rem 0.75rem rgba(0,0,0,0.6),
                      0 0 0 2px var(--color-accent-light);
        }

        .name {
          font-weight: 600;
          font-size: 1.1rem;
          color: var(--color-accent);
          margin: 0.5rem 0 0.25rem 0;
        }

        .username {
          font-weight: 500;
          font-size: 0.9rem;
          color: var(--color-accent-dark);
          opacity: 0.8;
        }

        .bio {
          font-size: 0.9rem;
          color: var(--color-light);
          opacity: 0.9;
          line-height: 1.4;
          margin: 0.5rem 0;
          max-width: 100%;
          word-wrap: break-word;
        }

        .stats {
          display: flex;
          gap: 1rem;
          margin: 0.5rem 0;
          flex-wrap: wrap;
          justify-content: center;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
        }

        .stat-value {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-accent);
        }

        .stat-label {
          font-size: 0.7rem;
          color: var(--color-light);
          opacity: 0.8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .repos {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-accent-dark);
          background: var(--color-accent-light);
          padding: 0.4rem 0.8rem;
          margin: 0.5rem;
          border-radius: 0.5rem;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
        }

        .profile-link {
          color: var(--color-accent);
          text-decoration: none;
          font-size: 0.8rem;
          margin-top: 0.5rem;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          transition: opacity 0.2s ease;
        }

        .profile-link:hover {
          opacity: 0.8;
        }

        .icon {
          font-size: 0.9rem;
        }

        /* Estados cuando faltan datos */
        .placeholder {
          color: var(--color-light);
          opacity: 0.6;
          font-style: italic;
        }

        .hidden {
          display: none;
        }
      </style>

      <div class="user-info">
        <!-- Avatar -->
        <img class="picture" 
             src="${avatarUrl || ''}" 
             alt="${name || 'User avatar'}"
             onerror="this.style.display='none'">
        
        <!-- Nombre -->
        ${name ? `<span class="name">${name}</span>` : ''}
        
        <!-- Bio -->
        ${bio ? `<div class="bio">${bio}</div>` : ''}
        
        <!-- Estadísticas -->
        <div class="stats">
          <div class="stat-item">
            <span class="stat-value">${publicRepos || 0}</span>
            <span class="stat-label">Repos</span>
          </div>
        </div>
        
        <!-- Repositorios públicos (versión destacada) -->
        ${publicRepos !== undefined ? `
          <span class="repos">
            <span class="icon">📁</span>
            ${publicRepos} repositorios públicos
          </span>
        ` : ''}
      </div>
    `;
  }

  updateUserData(newData: Partial<User>) {
    if (this.user) {
      this.user = { ...this.user, ...newData };
      this.render();
    }
  }

  clear() {
    this.user = undefined;
    this.render();
  }
}

if (!customElements.get('user-info')) {
  customElements.define('user-info', UserInfo);
}