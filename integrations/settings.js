document.querySelectorAll(".sjs-integrations form[data-confirm]").forEach((form) => {
    form.addEventListener("submit", (event) => {
        if (!window.confirm(form.dataset.confirm)) event.preventDefault();
    });
});

document.querySelectorAll(".sjs-integrations [data-copy]").forEach((button) => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.copy);
        const done = () => { button.textContent = button.dataset.copied; };
        input.select();
        if (navigator.clipboard) navigator.clipboard.writeText(input.value).then(done, () => document.execCommand("copy") && done());
        else if (document.execCommand("copy")) done();
    });
});
