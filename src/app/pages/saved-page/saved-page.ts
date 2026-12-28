import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GrimoireEntry, GrimoireKind } from '../../models/open5e.models';
import { GrimoireService } from '../../services/grimoire.service';
import { kindLabel } from '../../utils/open5e-utils';

@Component({
  selector: 'app-saved-page',
  imports: [RouterLink],
  templateUrl: './saved-page.html',
  styleUrl: './saved-page.scss',
})
export class SavedPageComponent {
  readonly grimoire = inject(GrimoireService);
  readonly confirmClear = signal(false);
  readonly kindLabel = kindLabel;

  readonly groups = computed(() =>
    (['spell', 'monster', 'class'] as GrimoireKind[]).map((kind) => ({
      kind,
      label: kindLabel(kind),
      items: this.grimoire.items().filter((e) => e.kind === kind),
    })),
  );

  remove(entry: GrimoireEntry): void {
    this.grimoire.remove(entry.kind, entry.slug);
  }

  clear(): void {
    if (!this.confirmClear()) {
      this.confirmClear.set(true);
      return;
    }
    this.grimoire.clear();
    this.confirmClear.set(false);
  }
}
