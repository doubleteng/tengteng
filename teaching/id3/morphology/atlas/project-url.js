window.AtlasPages = {
  link(id, study) {
    const number = String(id).padStart(2, '0');
    return 'projects/' + number + '.html' + (study ? '#precedent-' + number + '-' + study : '');
  }
};
