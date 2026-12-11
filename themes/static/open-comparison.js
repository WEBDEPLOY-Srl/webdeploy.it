// SPDX-FileCopyrightText: 2026 WEBDEPLOY S.R.L.
// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  if (window.parent !== window || document.querySelector('#wd-stage')) return;
  const stage = document.createElement('main');
  stage.id = 'wd-stage';
  stage.append(document.createElement('wd-live-divider'));
  for (const view of ['night', 'day']) {
    const frame = document.createElement('iframe');
    frame.id = 'wd-' + view;
    frame.title = view === 'day' ? 'Day site' : 'Night site';
    const url = new URL(location.href);
    url.searchParams.delete('compare');
    url.searchParams.set('__wd_pane', view);
    frame.src = url.href;
    stage.append(frame);
  }
  document.body.replaceChildren(stage);
})();
