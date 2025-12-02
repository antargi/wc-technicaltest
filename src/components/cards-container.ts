export class CardsContainer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.render();
  }

  render() {
    this.shadowRoot!.innerHTML = `
      <style>
        .container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
          gap: 1.5rem;
          padding: 1.5rem;
          width: 100%;
          max-width: 80rem;
          box-sizing: border-box;
        }

        @media (min-width: 768px) {
          .container {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        ::slotted(*) {
          width: 100%;
        }
      </style>
      <div class="container">
        <slot></slot>
      </div>
    `;
  }
}

if (!customElements.get('cards-container')) {
  customElements.define('cards-container', CardsContainer);
}
