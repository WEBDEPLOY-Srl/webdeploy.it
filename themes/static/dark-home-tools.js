(() => {
  const directory = document.querySelector('[data-tools-directory]');
  if (!directory) return;

  const filter = directory.querySelector('[data-tools-filter]');
  const select = filter?.querySelector('select');
  const status = directory.querySelector('[data-tools-status]');
  const groups = Array.from(directory.querySelectorAll('[data-tool-group]'));
  if (!filter || !select || !status || groups.length === 0) return;

  const total = groups.reduce((sum, group) => sum + Number(group.dataset.toolCount || 0), 0);
  filter.hidden = false;

  const update = () => {
    const selected = select.value;
    let shown = 0;
    let selectedGroup = null;

    for (const group of groups) {
      const visible = selected === 'all' || group.dataset.toolGroup === selected;
      group.hidden = !visible;
      if (visible) {
        shown += Number(group.dataset.toolCount || 0);
        selectedGroup = group;
      }
    }

    if (selected === 'all') {
      status.textContent = `Showing all ${total} tools in ${groups.length} categories.`;
    } else if (selectedGroup) {
      const label = selectedGroup.querySelector('h3')?.firstElementChild?.textContent?.trim() || 'selected category';
      status.textContent = `Showing ${shown} tools in ${label}.`;
    }
  };

  select.addEventListener('change', update);
  update();
})();
