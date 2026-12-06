document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('language-toggle');
    let currentLanguage = 'en';

    function changeLanguage(language) {
        currentLanguage = language;

        document.documentElement.lang = language;
        document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';

        document.querySelectorAll('[data-en][data-fa]').forEach(element => {
            element.textContent = element.dataset[language];
        });

        toggle.textContent = language === 'en' ? 'فارسی' : 'English';
    }

    toggle.addEventListener('click', () => {
        changeLanguage(currentLanguage === 'en' ? 'fa' : 'en');
    });

    changeLanguage('en');
});
