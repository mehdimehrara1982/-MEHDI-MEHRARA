document.addEventListener('DOMContentLoaded', async () => {
    const links = document.querySelectorAll('nav a');

    links.forEach(link => {
        link.addEventListener('click', () => {
            links.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });

    const gallery = document.getElementById('artwork-gallery');

    if (!gallery) return;

    try {
        const response = await fetch('content/artworks.json', {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Could not load artwork data.');
        }

        const data = await response.json();
        const works = Array.isArray(data.works) ? data.works : [];

        gallery.replaceChildren();

        if (works.length === 0) {
            gallery.textContent = 'New artworks will be added soon.';
            return;
        }

        works.forEach(work => {
            const card = document.createElement('article');
            card.className = 'artwork-card';

            const image = document.createElement('img');
            image.src = work.image || '';
            image.alt = work.title || 'Artwork by Mehdi Mehrara';
            image.loading = 'lazy';
            card.appendChild(image);

            const details = document.createElement('div');
            details.className = 'artwork-details';

            const title = document.createElement('h3');
            title.textContent = work.title || '';
            details.appendChild(title);

            const meta = document.createElement('p');
            meta.className = 'artwork-meta';
            meta.textContent = [
                work.collection,
                work.year,
                work.medium,
                work.dimensions
            ].filter(Boolean).join('  ·  ');
            details.appendChild(meta);

            if (work.description) {
                const description = document.createElement('p');
                description.className = 'artwork-description';
                description.textContent = work.description;
                details.appendChild(description);
            }

            card.appendChild(details);
            gallery.appendChild(card);
        });

    } catch (error) {
        gallery.textContent = 'The artwork gallery could not be loaded.';
        console.error(error);
    }

    console.log('MEHDI MEHRARA Portfolio loaded successfully.');
});
