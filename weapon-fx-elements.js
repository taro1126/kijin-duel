/* Portrait-local art only. The combat engine decides when a weapon proc occurs. */
(function () {
  'use strict';
  const flame =
    '<svg class="gear-proc weapon-fx weapon-fx-flame" viewBox="0 0 132 105" aria-hidden="true" focusable="false">' +
      '<g class="weapon-fx-shard weapon-fx-shard-west"><path d="M63 20Q49 27 39 27L40 47 49 61 59 48 52 46Z"/><path d="M54 29 45 33 46 45 50 50" class="weapon-fx-facet"/></g>' +
      '<g class="weapon-fx-shard weapon-fx-shard-east"><path d="M66 20Q80 26 91 27L89 54Q86 66 66 81L53 71 72 51 64 48Z"/><path d="M74 32 84 34 82 53Q80 62 69 70" class="weapon-fx-facet"/></g>' +
      '<g class="weapon-fx-flame-cut"><path class="weapon-fx-flame-shell" d="M8 88Q24 73 48 64 36 63 30 63 58 47 83 32 102 20 123 10 115 18 105 31L118 27Q94 43 79 53L95 50Q64 76 37 85 19 91 8 88Z"/>' +
      '<path class="weapon-fx-flame-core" d="M15 85Q42 72 65 51 85 34 118 13 104 27 87 41L100 37Q76 55 60 66L76 60Q53 77 15 85Z"/>' +
      '<path class="weapon-fx-flame-edge" d="M28 81Q65 61 108 23M48 79 62 74M74 36 80 33"/></g>' +
      '<g class="weapon-fx-embers"><path d="M18 74l9-6-4 8Z M37 54l10-8-4 9Z M13 92l13-3-8 6Z M78 21l5-7 1 6Z M101 56l11-4-7 7Z M108 66l6-3-2 5Z M57 94l6-5-2 6Z M105 18l7-6-2 6Z"/><circle cx="32" cy="90" r="1.65"/><circle cx="93" cy="16" r="1.65"/><circle cx="30" cy="52" r="1.4"/><circle cx="119" cy="36" r="1.7"/></g>' +
    '</svg>';
  const thunder =
    '<svg class="gear-proc weapon-fx weapon-fx-thunder" viewBox="0 0 100 122" aria-hidden="true" focusable="false">' +
      '<g class="weapon-fx-thunder-branches"><path d="M54 46 38 45 24 60 19 56 11 68M55 65 71 51 84 56 95 46M59 83 76 82 82 93 93 94M49 24 36 29 28 19" /><path d="M69 99 77 103 94 100M55 98 43 107 19 104 12 112" /></g>' +
      '<g class="weapon-fx-thunder-bolt"><path class="weapon-fx-thunder-shell" d="M60 2 47 23 65 29 49 49 68 62 47 83 59 90 45 113 48 90 37 83 52 64 36 49 50 31 37 26 48 5Z"/>' +
      '<path class="weapon-fx-thunder-core" d="M55 4 44 24 59 29 44 49 61 62 42 83 53 90 46 107 51 90 40 83 57 63 41 49 55 30 42 25 50 6Z" />' +
      '<path class="weapon-fx-thunder-edge" d="M50 9 43 24 57 30 43 48 59 62 41 82 51 90 47 104"/></g>' +
      '<g class="weapon-fx-thunder-sparks"><path d="M48 103 34 101 25 90M52 108 66 105 70 94M68 110l12 1M29 108l-9-2M38 95l-7-12M62 94l4-11"/><path class="weapon-fx-thunder-dots" d="M24 94h1m53 5h1m-12 14h1m-35 0h1m-17-12h1m42-17h1" /></g>' +
    '</svg>';
  globalThis.kijinElementFx = Object.freeze({
    render(kind) {
      return kind === 'flame' ? flame : kind === 'thunder' ? thunder : '';
    }
  });
})();
