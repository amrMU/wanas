/* UI-only interactions. No business logic, API calls or persistent state. */
$(function () {
    $('[data-ui-theme-toggle]').on('click', function () {
        const $root = $('html');
        const isDark = $root.attr('data-bs-theme') === 'dark';

        $root.attr('data-bs-theme', isDark ? 'light' : 'dark');
        $(this).find('i').toggleClass('bi-moon-stars bi-sun');
        $(this).attr('aria-pressed', String(!isDark));
    });

    $('[data-ui-choice]').on('click', function () {
        const $choice = $(this);
        const $group = $choice.closest('[data-ui-choice-group]');

        $group
            .find('[data-ui-choice]')
            .removeClass('active')
            .attr('aria-pressed', 'false');
        $choice.addClass('active').attr('aria-pressed', 'true');
    });
});

export {};
