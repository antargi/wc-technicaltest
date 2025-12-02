import './app-card';
import './metrics-info';
import type { UserMetrics } from '../types/types';

export class MetricsCard extends HTMLElement {
    metrics?: UserMetrics | null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    set data(metrics: UserMetrics | undefined) {
        this.metrics = metrics;
        this.render();
    }

    render() {
        if (!this.shadowRoot || !this.metrics) {
            this.shadowRoot!.innerHTML = '';
            return;
        }

        this.shadowRoot.innerHTML = `
      <style>
        .metrics-card {
          width: 100%;
        }
      </style>
      <app-card title="Métricas de usuario" class="metrics-card">
        <metrics-info slot="content"></metrics-info>
      </app-card>
    `;

        const metricsInfo = this.shadowRoot!.querySelector('metrics-info') as any;
        if (metricsInfo) {
            metricsInfo.data = this.metrics;
        }
    }
}

customElements.define('metrics-card', MetricsCard);
