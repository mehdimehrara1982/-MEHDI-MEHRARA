function resolveImagePath(path) {
    if (!path) return '';

    const repoPrefix = '/-MEHDI-MEHRARA/';

    if (location.pathname.startsWith(repoPrefix)) {
        return path.startsWith('images/')
            ? repoPrefix + path
            : path;
    }

    return path.startsWith(repoPrefix)
        ? path.slice(repoPrefix.length)
        : path;
}

document.addEventListener('DOMContentLoaded', async () => {
    const collectionGallery = document.getElementById('collection-gallery');
    const collectionView = document.getElementById('collection-view');
    const artworkView = document.getElementById('artwork-view');
    const artworkGallery = document.getElementById('artwork-gallery');
    const titleElement = document.getElementById('active-collection-title');
    const descriptionElement = document.getElementById('active-collection-description');
    const collectionLanguageSwitch = document.getElementById('collection-language-switch');
    const collectionLanguageButtons = document.querySelectorAll('[data-collection-lang]');
    let activeCollection = null;

    function updateCollectionDescription(language) {
        if (!activeCollection) return;

        const isPersian = language === 'fa';
        const description = isPersian
            ? (activeCollection.description_fa || '')
            : (activeCollection.description_en || activeCollection.description || '');

        descriptionElement.textContent = description;
        descriptionElement.lang = language;
        descriptionElement.dir = isPersian ? 'rtl' : 'ltr';

        collectionLanguageButtons.forEach(button => {
            const isActive = button.dataset.collectionLang === language;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        });
    }

    collectionLanguageButtons.forEach(button => {
        button.addEventListener('click', () => {
            updateCollectionDescription(button.dataset.collectionLang);
        });
    });

    const lightbox = document.getElementById('artwork-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');

    // Load homepage hero image from Site Settings
    const heroImage = document.querySelector('.hero-image img');

    try {
        const settingsResponse = await fetch('content/site-settings.json', { cache: 'no-store' });
        if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            if (settings.hero_image && heroImage) {
                heroImage.src = resolveImagePath(settings.hero_image);
            }
            const aboutProfileImage = document.querySelector('.about-profile-photo img');
            if (settings.about_image && aboutProfileImage) {
                aboutProfileImage.src = resolveImagePath(settings.about_image);
            }
        }
    } catch (error) {
        console.warn('Homepage image settings could not be loaded:', error);
    }


    let collections = [];
    let activeWorks = [];
    let activeImageIndex = 0;

    // Navigation
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('nav a').forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Load portfolio
    try {
        const response = await fetch('content/portfolio.json', { cache: 'no-store' });
        if (!response.ok) throw new Error('Portfolio could not be loaded.');

        const data = await response.json();
        collections = Array.isArray(data.collections) ? data.collections : [];

        renderCollections();
        handleRoute();

        console.log('MEHDI MEHRARA Portfolio loaded successfully.');
    } catch (error) {
        console.error(error);
        collectionGallery.textContent = 'The collections could not be loaded. Please try again later.';
    }

    // Create collection folders
    function renderCollections() {
        collectionGallery.replaceChildren();

        if (!collections.length) {
            collectionGallery.textContent = 'Collections will be added soon.';
            return;
        }

        collections.forEach((collection, index) => {
            const works = Array.isArray(collection.works) ? collection.works : [];
            const firstArtwork = works.find(work => work.image);
            const previewImage = collection.cover_image || (firstArtwork && firstArtwork.image);

            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'collection-card';
            card.setAttribute('aria-label', `Open ${collection.title || 'collection'}`);

            const folder = document.createElement('span');
            folder.className = 'folder-art';

            const tab = document.createElement('span');
            tab.className = 'folder-tab';

            const body = document.createElement('span');
            body.className = 'folder-body';

            if (previewImage) {
                const image = document.createElement('img');
                image.className = 'folder-preview';
                image.src = resolveImagePath(previewImage);
                image.alt = `Preview of ${collection.title || 'art collection'}`;
                image.loading = 'lazy';

                image.addEventListener('error', () => {
                    const placeholder = document.createElement('span');
                    placeholder.className = 'folder-placeholder';
                    placeholder.textContent = 'M.';
                    image.replaceWith(placeholder);
                });

                body.appendChild(image);
            } else {
                const placeholder = document.createElement('span');
                placeholder.className = 'folder-placeholder';
                placeholder.textContent = 'M.';
                body.appendChild(placeholder);
            }

            const overlay = document.createElement('span');
            overlay.className = 'folder-overlay';

            const number = document.createElement('span');
            number.className = 'folder-number';
            number.textContent = String(index + 1).padStart(2, '0');

            const arrow = document.createElement('span');
            arrow.className = 'folder-open';
            arrow.textContent = '↗';

            overlay.append(number, arrow);
            body.appendChild(overlay);
            folder.append(tab, body);

            const info = document.createElement('span');
            info.className = 'collection-info';

            const text = document.createElement('span');

            const title = document.createElement('span');
            title.className = 'collection-title';
            title.textContent = collection.title || 'Untitled Collection';

            const count = document.createElement('span');
            count.className = 'collection-count';
            count.textContent = `${works.length} ${works.length === 1 ? 'ARTWORK' : 'ARTWORKS'}`;

            text.append(title, count);

            const infoArrow = document.createElement('span');
            infoArrow.className = 'collection-arrow';
            infoArrow.textContent = '↗';

            info.append(text, infoArrow);
            card.append(folder, info);

            card.addEventListener('click', () => {
                location.hash = `collection/${encodeURIComponent(collection.id)}`;
            });

            collectionGallery.appendChild(card);
        });
    }

    // Open a collection
    function openCollection(collection) {
        const works = Array.isArray(collection.works) ? collection.works : [];

        collectionView.hidden = true;
        artworkView.hidden = false;

        titleElement.textContent = collection.title || 'Untitled Collection';
        activeCollection = collection;

        const hasEnglish = Boolean(collection.description_en || collection.description);
        const hasPersian = Boolean(collection.description_fa);
        collectionLanguageSwitch.hidden = !(hasEnglish || hasPersian);

        updateCollectionDescription(hasEnglish ? 'en' : 'fa');

        artworkGallery.replaceChildren();
        activeWorks = works.filter(work => work.image);

        if (!activeWorks.length) {
            const empty = document.createElement('div');
            empty.className = 'empty-collection';

            const symbol = document.createElement('span');
            symbol.textContent = 'M.';

            const message = document.createElement('p');
            message.textContent = 'New artworks will be added to this collection soon.';

            empty.append(symbol, message);
            artworkGallery.appendChild(empty);
            return;
        }

        activeWorks.forEach((work, index) => {
            const card = document.createElement('article');
            card.className = 'artwork-card';

            const imageButton = document.createElement('button');
            imageButton.type = 'button';
            imageButton.className = 'artwork-image-button';
            imageButton.setAttribute('aria-label', 'View artwork larger');

            const image = document.createElement('img');
            image.src = resolveImagePath(work.image);
            image.alt = `Artwork ${index + 1} by Mehdi Mehrara`;
            image.loading = 'lazy';

            imageButton.appendChild(image);
            imageButton.addEventListener('click', () => openLightbox(index));

            const details = document.createElement('div');
            details.className = 'artwork-details';

            const meta = document.createElement('p');
            meta.className = 'artwork-meta';
            meta.textContent = [work.year, work.medium, work.dimensions]
                .filter(Boolean)
                .join(' · ');

            if (meta.textContent) details.appendChild(meta);

            if (work.description) {
                const description = document.createElement('p');
                description.className = 'artwork-description';
                description.textContent = work.description;
                details.appendChild(description);
            }

            card.append(imageButton, details);
            artworkGallery.appendChild(card);
        });
    }

    // Route handling
    function handleRoute() {
        const route = decodeURIComponent(location.hash.slice(1));

        if (route.startsWith('collection/')) {
            const id = route.slice('collection/'.length);
            const collection = collections.find(item => item.id === id);

            if (collection) {
                openCollection(collection);
                return;
            }
        }

        collectionView.hidden = false;
        artworkView.hidden = true;
    }

    window.addEventListener('hashchange', handleRoute);

    document.getElementById('back-to-collections').addEventListener('click', () => {
        location.hash = 'works';
    });

    // Lightbox
    function openLightbox(index) {
        if (!activeWorks.length) return;

        activeImageIndex = index;
        updateLightbox();

        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function updateLightbox() {
        const work = activeWorks[activeImageIndex];
        if (!work) return;

        lightboxImage.src = resolveImagePath(work.image);
        lightboxImage.alt = `Artwork by Mehdi Mehrara`;

        lightboxCaption.textContent = [
            work.year,
            work.medium,
            work.dimensions
        ].filter(Boolean).join(' · ');

        document.getElementById('lightbox-prev').style.display =
            activeWorks.length > 1 ? '' : 'none';

        document.getElementById('lightbox-next').style.display =
            activeWorks.length > 1 ? '' : 'none';
    }

    function showPrevious() {
        if (!activeWorks.length) return;
        activeImageIndex = (activeImageIndex - 1 + activeWorks.length) % activeWorks.length;
        updateLightbox();
    }

    function showNext() {
        if (!activeWorks.length) return;
        activeImageIndex = (activeImageIndex + 1) % activeWorks.length;
        updateLightbox();
    }

    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev').addEventListener('click', showPrevious);
    document.getElementById('lightbox-next').addEventListener('click', showNext);

    lightbox.addEventListener('click', event => {
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', event => {
        if (!lightbox.classList.contains('open')) return;

        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') showPrevious();
        if (event.key === 'ArrowRight') showNext();
    });
});

// ABOUT SECTION LANGUAGE SWITCH
document.addEventListener('DOMContentLoaded', () => {
    const languageButtons = document.querySelectorAll('[data-about-lang]');
    const languageContents = document.querySelectorAll('[data-about-content]');

    languageButtons.forEach(button => {
        button.addEventListener('click', () => {
            const selectedLanguage = button.dataset.aboutLang;

            languageButtons.forEach(item => {
                const isActive = item === button;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-pressed', String(isActive));
            });

            languageContents.forEach(content => {
                content.classList.toggle(
                    'active',
                    content.dataset.aboutContent === selectedLanguage
                );
            });
        });
    });

    languageButtons.forEach(button => {
        button.setAttribute(
            'aria-pressed',
            String(button.classList.contains('active'))
        );
    });
});
