(function() {
    var backRedirectUrl = "back.html";
    history.pushState({}, "", location.href);
    history.pushState({}, "", location.href);
    window.onpopstate = function() {
        setTimeout(function() {
            location.href = backRedirectUrl;
        }, 1);
    };
})();
