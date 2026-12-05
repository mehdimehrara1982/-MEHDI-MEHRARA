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

    const collections = [
        {
            number: '01',
            title: 'It Was Raining',
            file: 'content/collections/it-was-raining/artworks.json'
        },
        {
            number: '02',
            title: 'Baran Bud',
            file: 'content/collections/baran-bud/artworks.json'
        },
        {
            number: '03',
            title: 'Pain Is at an Angle That Fills My Gaze',
            file: 'content/collections/pain-is-at-an-angle/artworks.json'
        }
    ];

    gallery.replaceChildren();

    const results = await Promise.all(
        collections.map(async collection => {
            try {
                const response = await fetch(collection.file, {
                    cache: 'no-store'
                });

                if (!response.ok) {
                    throw new Error(`Could not load ${collection.title}`);
                }

                const data = await response.json();

                return {
                    collection,
                    works: Array.isArray(data.works) ? data.works : [],
                    error: false
                };
            } catch (error) {
                console.error(error);

                return {
                    collection,
                    works: [],
                    error: true
                };
            }
        })
    );

    results.forEach(({ collection, works, error }) => {
        const section = document.createElement('section');
        section.className = 'collection-section';

        const heading = document.createElement('div');
        heading.className = 'collection-heading';

        const number = document.createElement('p');
        number.textContent = `${collection.number} / COLLECTION`;

        const title = document.createElement('h3');
        title.textContent = collection.title;

        heading.append(number, title);
        section.appendChild(heading);

        const grid = document.createElement('div');
        grid.className = 'artwork-grid';

        if (error) {
            grid.textContent = 'This collection could not be loaded.';
        } else if (works.length === 0) {
            grid.textContent = 'New artworks will be added soon.';
        } else {
            works.forEach(work => {
                const card = document.createElement('article');
                card.className = 'artwork-card';

                if (work.image) {
                    const image = document.createElement('img');
                    image.src = work.image;
                    image.alt = `${collection.title} artwork by Mehdi Mehrara`;
                    image.loading = 'lazy';
                    card.appendChild(image);
                }

                const details = document.createElement('div');
                details.className = 'artwork-details';

                const meta = document.createElement('p');
                meta.className = 'artwork-meta';
                meta.textContent = [
                    work.year,
                    work.medium,
                    work.dimensions
                ].filter(Boolean).join('  ·  ');

                if (meta.textContent) {
                    details.appendChild(meta);
                }

                if (work.description) {
                    const description = document.createElement('p');
                    description.className = 'artwork-description';
                    description.textContent = work.description;
                    details.appendChild(description);
                }

                card.appendChild(details);
                grid.appendChild(card);
            });
        }

        section.appendChild(grid);
        gallery.appendChild(section);
    });

    console.log('MEHDI MEHRARA Portfolio loaded successfully.');
});
