
// ========================================
// COSMOS - PLANET INFORMATION
// ========================================

const planets = [
    ['Mercury', 4879, 167, 57.9,
        'A small rocky world with extreme temperature changes.',
        '#a6a19a'],

    ['Venus', 12104, 464, 108.2,
        'A thick atmosphere traps heat, making Venus the hottest planet.',
        '#e4bd79'],

    ['Earth', 12756, 15, 149.6,
        'Our home world, with liquid oceans and known life.',
        '#478ac7'],

    ['Mars', 6792, -65, 228,
        'A rocky red planet with enormous volcanoes and canyons.',
        '#c36a45'],

    ['Jupiter', 142984, -110, 778.5,
        'The largest planet, famous for its Great Red Spot.',
        '#d1a480'],

    ['Saturn', 120536, -140, 1432,
        'A gas giant surrounded by spectacular icy rings.',
        '#dfc38b'],

    ['Uranus', 51118, -195, 2867,
        'An ice giant that rotates on its side.',
        '#91d9df'],

    ['Neptune', 49528, -200, 4515,
        'A distant ice giant with powerful winds.',
        '#426bd8']
];

const byId = id => document.getElementById(id);


// ========================================
// SOLAR SYSTEM EXPLORER
// ========================================

if (byId('planetButtons')) {

    const buttons = byId('planetButtons');

    function showPlanet(index) {

        const [
            name,
            size,
            temp,
            distance,
            description,
            color
        ] = planets[index];

        byId('planetName').textContent = name;

        byId('planetDescription').textContent =
            description;

        byId('planetArt').style.background =
            `radial-gradient(circle at 30% 25%,
            #ffffff88, transparent 35%),
            radial-gradient(circle at 35% 35%,
            ${color}, #080b12 85%)`;

        byId('planetStats').innerHTML = `
            <div>
                Diameter
                <strong>${size.toLocaleString()} km</strong>
            </div>

            <div>
                Temperature
                <strong>${temp} °C</strong>
            </div>

            <div>
                Sun distance
                <strong>${distance} M km</strong>
            </div>
        `;

        [...buttons.children].forEach((button, i) => {

            button.setAttribute(
                'aria-pressed',
                String(i === index)
            );

        });

    }

    // Create planet buttons and dropdown options

    planets.forEach((planet, i) => {

        const button = document.createElement('button');

        button.textContent = planet[0];

        button.addEventListener('click', () => {
            showPlanet(i);
        });

        buttons.append(button);

        for (const id of ['firstPlanet', 'secondPlanet']) {

            const option = document.createElement('option');

            option.value = i;
            option.textContent = planet[0];

            byId(id).append(option);

        }

    });


    // Compare two planets

    function compare() {

        const a = planets[
            Number(byId('firstPlanet').value)
        ];

        const b = planets[
            Number(byId('secondPlanet').value)
        ];

        byId('comparison').innerHTML = `

            <table>

                <thead>
                    <tr>
                        <th>Property</th>
                        <th>${a[0]}</th>
                        <th>${b[0]}</th>
                    </tr>
                </thead>

                <tbody>

                    <tr>
                        <th>Diameter (km)</th>
                        <td>${a[1].toLocaleString()}</td>
                        <td>${b[1].toLocaleString()}</td>
                    </tr>

                    <tr>
                        <th>Temperature (°C)</th>
                        <td>${a[2]}</td>
                        <td>${b[2]}</td>
                    </tr>

                    <tr>
                        <th>Sun distance (million km)</th>
                        <td>${a[3]}</td>
                        <td>${b[3]}</td>
                    </tr>

                </tbody>

            </table>
        `;

    }

    byId('firstPlanet').value = 2;
    byId('secondPlanet').value = 3;

    byId('firstPlanet').addEventListener(
        'change', compare
    );

    byId('secondPlanet').addEventListener(
        'change', compare
    );

    showPlanet(2);
    compare();

}


// ========================================
// NASA DISCOVERY
// ========================================

if (byId('loadApod')) {

    const topic = byId('apodDate');
    const button = byId('loadApod');
    const status = byId('apodStatus');

    async function loadDiscovery() {

        button.disabled = true;

        status.textContent =
            "Connecting to NASA's image library...";

        byId('apodResult').hidden = true;
        byId('apodMedia').replaceChildren();

        try {

            const apiUrl =
                'https://images-api.nasa.gov/search?q=' +
                encodeURIComponent(topic.value) +
                '&media_type=image&page_size=30';

            const response = await fetch(apiUrl);

            if (!response.ok) {

                throw new Error(
                    'NASA API error: ' + response.status
                );

            }

            const data = await response.json();

            const discoveries =
                data.collection.items.filter(item => {

                    return item.links &&
                        item.links.length > 0 &&
                        item.data &&
                        item.data.length > 0;

                });

            if (discoveries.length === 0) {

                throw new Error(
                    'No discoveries found.'
                );

            }

            // Select a random discovery

            const randomIndex = Math.floor(
                Math.random() * discoveries.length
            );

            const discovery = discoveries[randomIndex];

            const information = discovery.data[0];

            byId('apodTitle').textContent =
                information.title;

            byId('apodMeta').textContent =
                'NASA · ' +
                new Date(
                    information.date_created
                ).toLocaleDateString();

            byId('apodExplanation').textContent =
                information.description ||
                'Explore this astronomical image from NASA.';


            // Display NASA image

            const image = document.createElement('img');

            image.src = discovery.links[0].href;
            image.alt = information.title;

            image.style.width = '100%';
            image.style.borderRadius = '16px';
            image.style.marginTop = '20px';

            image.addEventListener('error', () => {

                status.textContent =
                    'NASA information loaded, but the image failed to display.';

            });

            byId('apodMedia').appendChild(image);

            byId('apodResult').hidden = false;

            status.textContent =
                'NASA discovery successfully retrieved.';

        } catch (error) {

            console.error(error);

            status.textContent =
                'Unable to connect to NASA. Please try again. ' +
                error.message;

        } finally {

            button.disabled = false;

        }

    }

    button.addEventListener(
        'click', loadDiscovery
    );

    // Automatically load a discovery

    loadDiscovery();

}


// ========================================
// SPACE CHALLENGE QUIZ
// ========================================

if (byId('question')) {

    const questions = [

        [
            'Which planet is the largest?',
            ['Earth', 'Jupiter', 'Saturn', 'Mars'],
            1
        ],

        [
            'Which planet is hottest?',
            ['Mercury', 'Mars', 'Venus', 'Neptune'],
            2
        ],

        [
            'Which planet is known as the Red Planet?',
            ['Mars', 'Venus', 'Earth', 'Uranus'],
            0
        ],

        [
            'How many planets orbit the Sun?',
            ['Seven', 'Nine', 'Ten', 'Eight'],
            3
        ],

        [
            'Which planet is famous for its prominent rings?',
            ['Mercury', 'Saturn', 'Earth', 'Mars'],
            1
        ]

    ];

    let current = 0;
    let score = 0;
    let answered = false;


    // Display the current question

    function render() {

        answered = false;

        byId('answers').replaceChildren();

        byId('feedback').textContent = '';

        byId('nextQuestion').hidden = true;

        byId('score').textContent =
            `Score: ${score} / ${questions.length}`;


        // Display final result

        if (current === questions.length) {

            byId('quizProgress').textContent =
                'Mission complete';

            byId('question').textContent =
                `Final score: ${score} out of ${questions.length}`;

            return;

        }

        const [question, options, correct] =
            questions[current];

        byId('quizProgress').textContent =
            `Question ${current + 1} of ${questions.length}`;

        byId('question').textContent = question;


        // Create answer buttons

        options.forEach((option, i) => {

            const button = document.createElement('button');

            button.textContent = option;

            button.addEventListener('click', () => {

                if (answered) {
                    return;
                }

                answered = true;

                if (i === correct) {
                    score++;
                }

                [...byId('answers').children].forEach(
                    (element, j) => {

                        element.disabled = true;

                        if (j === correct) {

                            element.classList.add('correct');

                        } else if (j === i) {

                            element.classList.add('wrong');

                        }

                    }
                );

                byId('feedback').textContent =
                    i === correct
                        ? 'Correct!'
                        : `Not quite. The correct answer is ${options[correct]}.`;

                byId('score').textContent =
                    `Score: ${score} / ${questions.length}`;

                byId('nextQuestion').textContent =
                    current === questions.length - 1
                        ? 'See results'
                        : 'Next question →';

                byId('nextQuestion').hidden = false;

            });

            byId('answers').append(button);

        });

    }


    // Next question

    byId('nextQuestion').addEventListener('click', () => {

        if (answered) {

            current++;
            render();

        }

    });


    // Restart the quiz

    byId('restartQuiz').addEventListener('click', () => {

        current = 0;
        score = 0;

        render();

    });

    render();

}
