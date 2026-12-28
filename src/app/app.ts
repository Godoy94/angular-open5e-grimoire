import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GrimoireService } from './services/grimoire.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header class="site-header">
      <div class="site-header__inner">
        <a class="brand" routerLink="/">
          <span class="brand__logo" aria-hidden="true">📖</span>
          <span>
            <strong>Open5e Grimoire</strong>
            <small>Grimório e bestiário de RPG · Open5e API</small>
          </span>
        </a>
        <nav class="site-nav" aria-label="Navegação principal">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">Explorar</a>
          <a routerLink="/grimorio" routerLinkActive="is-active">★ Meu grimório ({{ grimoire.count() }})</a>
        </nav>
      </div>
    </header>
    <div id="conteudo">
      <router-outlet />
    </div>
    <footer class="site-footer">
      <p>
        Dados fornecidos pela <a href="https://open5e.com/" target="_blank" rel="noopener">Open5e API</a>, sob licenças
        de conteúdo aberto. Projeto de portfólio.
      </p>
    </footer>
  `,
  styles: `
    .skip-link {
      position: absolute;
      left: -999px;
      top: 8px;
      background: #fff;
      padding: 8px 12px;
      border-radius: 8px;
      z-index: 10;
    }
    .skip-link:focus {
      left: 8px;
    }
    .site-header {
      background: linear-gradient(115deg, #2e1065, #5b21b6 55%, #8b5cf6);
      color: #fff;
    }
    .site-header__inner {
      max-width: 1320px;
      margin: 0 auto;
      padding: 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #fff;
      text-decoration: none;
    }
    .brand__logo {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.18);
      font-size: 1.6rem;
    }
    .brand strong {
      display: block;
      font-family: 'Cinzel', 'Sora', sans-serif;
      font-size: 1.4rem;
      line-height: 1.1;
    }
    .brand small {
      opacity: 0.92;
      font-size: 0.82rem;
    }
    .site-nav {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .site-nav a {
      color: #fff;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid rgba(255, 255, 255, 0.5);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.88rem;
    }
    .site-nav a.is-active {
      background: #fff;
      color: #4c1d95;
    }
    .site-footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.88rem;
      padding: 20px;
      border-top: 1px solid var(--border);
      margin-top: 30px;
    }
  `,
})
export class App {
  readonly grimoire = inject(GrimoireService);
}
