
(function ($) {
    "use strict";
    $(document).on('click', '.wtbm [data-href]', function () {
        // data-href can also come from post content: only follow http(s) links.
        let href = $(this).data('href');
        let url = null;
        try {
            url = href ? new URL(String(href), document.baseURI) : null;
        } catch (e) {
            url = null;
        }
        if (url && (url.protocol === 'http:' || url.protocol === 'https:')) {
            window.location.href = url.href;
        }
    });
}(jQuery));