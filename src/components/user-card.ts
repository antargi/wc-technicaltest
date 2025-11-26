import './app-card';
import './user-info';
import type { User } from '../types/types';

export class UserCard extends HTMLElement {
  user?: User | null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  set data(user: User | undefined) {
    this.user = user;
    this.render();
    
    console.log('UserCard - datos recibidos:', user);
  }

  render() {
    if (!this.shadowRoot) return;

    this.shadowRoot.innerHTML = `
      <style>
        .go-button {
          background: var(--color-accent-dark);
          color: var(--color-white);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          border: none;
          cursor: pointer;
          font-weight: 500;
          transition: background 0.2s ease;
          margin-top: 1rem;
          align-self: center;
        }
        
        .go-button:hover {
          background: var(--color-accent);
          transform: translateY(-1px);
        }
        
        .go-button:active {
          transform: translateY(0);
        }
        
        /* Asegurar que user-info ocupe todo el ancho */
        ::slotted(user-info) {
          width: 100%;
        }
      </style>
      
      <app-card title="Información de Usuario">
        <div slot="content">
          <user-info></user-info>
        </div>
        <button slot="action" class="go-button">
          <span style="margin-right: 0.25rem;">🔗</span>
          Ir al perfil
        </button>
      </app-card>
    `;

    const userInfo = this.shadowRoot.querySelector('user-info') as any;
    if (userInfo && this.user) {
      console.log('Pasando datos a UserInfo:', this.user);
      userInfo.data = this.user;
    }

    const button = this.shadowRoot.querySelector('.go-button');
    if (button && this.user?.htmlUrl) {
      button.addEventListener('click', () => {
        window.open(this.user!.htmlUrl, '_blank', 'noopener,noreferrer');
      });
    } else if (button) {
      (button as HTMLButtonElement).disabled = true;
      (button as HTMLButtonElement).style.opacity = '0.5';
      (button as HTMLButtonElement).style.cursor = 'not-allowed';
    }
  }
}

customElements.define('user-card', UserCard);