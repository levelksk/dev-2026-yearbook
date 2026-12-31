const issueControls = document.querySelector('#issue-controls');
const issueFooter = document.querySelector('#issue-footer');
const issueStatus = document.querySelector('#issue-status');
const previousIssue = document.querySelector('#issue-prev');
const nextIssue = document.querySelector('#issue-next');
const issueButtons = Array.from(document.querySelectorAll('[data-issue]'));
const issues = Array.from(document.querySelectorAll('[data-issue-page]'));
if (issueButtons.length && issueButtons.length === issues.length) {
  let selected = 0;
  function showIssue(index) {
    selected = Math.max(0, Math.min(issues.length - 1, index));
    issues.forEach((page, i) => { page.hidden = i !== selected; });
    issueButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    previousIssue.setAttribute('aria-disabled', String(selected === 0));
    nextIssue.setAttribute('aria-disabled', String(selected === issues.length - 1));
    issueStatus.textContent = `${selected + 5} 月 · ${String(selected + 1).padStart(2, '0')} / ${String(issues.length).padStart(2, '0')}`;
  }
  issueButtons.forEach((button, i) => {
    button.addEventListener('click', () => showIssue(i));
    button.addEventListener('keydown', event => {
      const target = {ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:issues.length - 1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      showIssue(target);
      issueButtons[selected].focus();
    });
  });
  previousIssue.addEventListener('click', () => showIssue(selected - 1));
  nextIssue.addEventListener('click', () => showIssue(selected + 1));
  const requested = new URLSearchParams(location.search).get('month');
  showIssue(issueButtons.findIndex(button => button.dataset.issue === requested));
  issueControls.hidden = issueFooter.hidden = false;
}
