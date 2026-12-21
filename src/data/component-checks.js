// Run the same declarative interactions in the React and Angular practice frames.
window.ComponentChecks = (() => {
  async function run(host, tests, mount) {
    const doc = host.ownerDocument;
    const win = doc.defaultView;
    const originalTitle = doc.title;
    const results = [];
    for (const { label, props = {}, steps = [], read, expected, title = originalTitle, watch = [] } of tests) {
      let fixture, prevented;
      const outputs = new Map(watch.map(name => [name, []]));
      const element = selector => {
        const found = host.querySelector(selector);
        if (!found) throw new Error('Missing element ' + selector + '.');
        return found;
      };
      try {
        doc.title = title;
        fixture = mount(watch, (name, value) => outputs.get(name).push(value));
        await fixture.act(() => fixture.render(structuredClone(props)));
        for (const [action, target, value] of steps) {
          await fixture.act(() => {
            switch (action) {
              case 'render': fixture.render(structuredClone(target)); break;
              case 'click': element(target).click(); break;
              case 'input': {
                const input = element(target);
                const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set;
                setter.call(input, value);
                input.dispatchEvent(new win.Event('input', { bubbles: true }));
                break;
              }
              case 'submit': {
                prevented = !element(target).dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
                break;
              }
              case 'unmount': fixture.destroy(); break;
              default: throw new Error('Unknown test action ' + action + '.');
            }
          });
        }
        const [kind, selector] = read;
        let got;
        switch (kind) {
          case 'text': got = element(selector).textContent.trim(); break;
          case 'texts': got = [...host.querySelectorAll(selector)].map(el => el.textContent.trim()); break;
          case 'value': got = element(selector).value; break;
          case 'disabled': got = element(selector).disabled; break;
          case 'title': got = doc.title; break;
          case 'prevented': got = prevented; break;
          case 'output': got = outputs.get(selector); break;
          default: throw new Error('Unknown test observation ' + kind + '.');
        }
        results.push({ label, expected, got, pass: JSON.stringify(got) === JSON.stringify(expected) });
      } catch (error) {
        results.push({ label, expected, error: String(error?.message ?? error), pass: false });
      } finally {
        if (fixture) await fixture.act(() => fixture.destroy());
        doc.title = originalTitle;
      }
    }
    return results;
  }
  return { run };
})();
