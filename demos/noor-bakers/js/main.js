(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner();
    
    
    // Initiate the wowjs
    new WOW().init();


    // Fixed Navbar
    $('.fixed-top').css('top', $('.top-bar').height());
    $(window).scroll(function () {
        if ($(this).scrollTop()) {
            $('.fixed-top').addClass('bg-dark').css('top', 0);
        } else {
            $('.fixed-top').removeClass('bg-dark').css('top', $('.top-bar').height());
        }
    });
    
    
    // Back to top button
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn('slow');
        } else {
            $('.back-to-top').fadeOut('slow');
        }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    // Header carousel
    $(".header-carousel").owlCarousel({
        autoplay: false,
        smartSpeed: 1500,
        loop: true,
        nav: true,
        dots: false,
        items: 1,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ]
    });


    // Facts counter
    $('[data-toggle="counter-up"]').counterUp({
        delay: 10,
        time: 2000
    });


    // Testimonials carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: false,
        smartSpeed: 1000,
        margin: 25,
        loop: true,
        center: true,
        dots: false,
        nav: true,
        navText : [
            '<i class="bi bi-chevron-left"></i>',
            '<i class="bi bi-chevron-right"></i>'
        ],
        responsive: {
            0:{
                items:1
            },
            768:{
                items:2
            },
            992:{
                items:3
            }
        }
    });


    // Noor Bakers: lightweight browser cart (front-end only)
    function readCart() {
        try { return JSON.parse(localStorage.getItem('noorBakersCart') || '[]'); }
        catch (e) { return []; }
    }
    function refreshCartStatus() {
        var cart = readCart();
        var count = cart.reduce(function (total, item) { return total + item.quantity; }, 0);
        document.querySelectorAll('.cart-status').forEach(function (node) {
            node.textContent = count ? ('Cart: ' + count + ' item' + (count === 1 ? '' : 's') + ' added.') : 'Your cart is empty.';
        });
    }
    document.addEventListener('click', function (event) {
        var button = event.target.closest('.add-to-cart');
        if (!button) return;
        var name = button.getAttribute('data-product');
        var cart = readCart();
        var existing = cart.find(function (item) { return item.name === name; });
        if (existing) existing.quantity += 1;
        else cart.push({ name: name, quantity: 1 });
        try { localStorage.setItem('noorBakersCart', JSON.stringify(cart)); } catch (e) {}
        refreshCartStatus();
        var oldText = button.textContent;
        button.textContent = 'Added to Cart';
        window.setTimeout(function () { button.textContent = oldText; }, 1100);
    });
    refreshCartStatus();

    // Reviews are saved in this browser (localStorage).
    function readReviews() {
        try { return JSON.parse(localStorage.getItem('noorBakersReviews')) || []; }
        catch (e) { return []; }
    }
    var reviewForm = document.getElementById('review-form');
    var reviewList = document.getElementById('review-list');
    var reviewFeedback = document.getElementById('review-feedback');
    function loadReviews() {
        if (!reviewList) return;
        showReviews(readReviews());
    }
    function showReviews(entries) {
        reviewList.innerHTML = '';
        if (!entries.length) {
            var empty = document.createElement('p');
            empty.className = 'text-center text-muted';
            empty.textContent = 'Be the first to share your experience.';
            reviewList.appendChild(empty);
            return;
        }
        entries.forEach(function (entry) {
            var col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4';
            var card = document.createElement('article');
            card.className = 'review-card h-100 p-4 rounded-3';
            var title = document.createElement('h5');
            title.textContent = entry.name + (entry.product ? ' · ' + entry.product : '');
            var stars = document.createElement('p');
            stars.className = 'text-primary mb-2';
            stars.textContent = '★'.repeat(Number(entry.rating)) + '☆'.repeat(5 - Number(entry.rating));
            var message = document.createElement('p');
            message.className = 'mb-0';
            message.textContent = entry.review;
            card.append(title, stars, message);
            col.appendChild(card);
            reviewList.appendChild(col);
        });
    }
    if (reviewForm) {
        loadReviews();
        reviewForm.addEventListener('submit', function (event) {
            event.preventDefault();
            var entry = {
                name: document.getElementById('review-name').value.trim(),
                product: document.getElementById('review-product').value,
                rating: document.getElementById('review-rating').value,
                review: document.getElementById('review-message').value.trim()
            };
            if (!entry.name || !entry.product || !entry.rating || !entry.review) return;
            try {
                localStorage.setItem('noorBakersReviews', JSON.stringify([entry].concat(readReviews())));
                reviewForm.reset();
                if (reviewFeedback) reviewFeedback.textContent = 'Thank you! Your review has been added.';
                loadReviews();
            } catch (e) {
                if (reviewFeedback) reviewFeedback.textContent = 'Could not save your review. Please try again.';
            }
        });
    }

    // Sweet Occasion Studio: 25 unique treat + occasion combinations.
    var treatSelect = document.getElementById('bake-choice');
    var occasionSelect = document.getElementById('bake-occasion');
    var inspireButton = document.getElementById('bake-inspire');
    if (treatSelect && occasionSelect) {
        var studioIdeas = {
        "Brownie Slab|Cosy Evening": {
                "title": "Cocoa Comfort for Two",
                "detail": "A warm brownie slab with a soft, fudgy centre makes a cosy evening feel extra special. Pair it with hot coffee and share a few rich squares.",
                "image": "img/brownie-slab-cosy-evening.jpg",
                "alt": "Brownie Slab styled for cosy evening",
                "theme": "Warm cocoa tones",
                "palette": "Chocolate · caramel · cream",
                "tags": [
                        "Fudgy brownie",
                        "Coffee pairing",
                        "Cosy sharing"
                ]
        },
        "Brownie Slab|Birthday": {
                "title": "Birthday Brownie Celebration",
                "detail": "Celebrate the birthday with a chocolate brownie slab dressed with colourful sprinkles and candles. A fun alternative for guests who love deep cocoa flavour.",
                "image": "img/brownie-slab-birthday.jpg",
                "alt": "Brownie Slab styled for birthday",
                "theme": "Birthday sparkle",
                "palette": "Blush · gold · confetti",
                "tags": [
                        "Birthday candles",
                        "Party-ready",
                        "Celebration finish"
                ]
        },
        "Brownie Slab|Thoughtful Gift": {
                "title": "A Little Box of Brownie Love",
                "detail": "Send a thoughtful surprise with rich brownie squares packed neatly and finished with a sweet gift touch. A heartfelt treat for someone special.",
                "image": "img/brownie-slab-thoughtful-gift.jpg",
                "alt": "Brownie Slab styled for thoughtful gift",
                "theme": "Gift-ready finish",
                "palette": "Soft pink · ivory · gold",
                "tags": [
                        "Thoughtful present",
                        "Gift styling",
                        "Sweet surprise"
                ]
        },
        "Brownie Slab|Family Get-together": {
                "title": "The Family Brownie Sharing Slab",
                "detail": "Bring everyone together around a generous brownie slab, cut into easy-to-share squares. Its rich chocolate taste is made for happy family moments.",
                "image": "img/brownie-slab-family-get-together.jpg",
                "alt": "Brownie Slab styled for family get-together",
                "theme": "Made to share",
                "palette": "Cocoa · vanilla · caramel",
                "tags": [
                        "Family sharing",
                        "Easy portions",
                        "Homemade joy"
                ]
        },
        "Brownie Slab|Festive Celebration": {
                "title": "Festive Chocolate Brownie Treat",
                "detail": "Make the season sweeter with a decadent brownie slab styled with festive colours and cheerful toppings. Perfect for adding chocolate joy to the celebration.",
                "image": "img/brownie-slab-festive-celebration.jpg",
                "alt": "Brownie Slab styled for festive celebration",
                "theme": "Festive delight",
                "palette": "Deep chocolate · red · gold",
                "tags": [
                        "Seasonal styling",
                        "Festive colours",
                        "Holiday treat"
                ]
        },
        "Celebration Cakes|Cosy Evening": {
                "title": "A Cosy Slice of Celebration Cake",
                "detail": "A softly frosted celebration cake brings a little sweetness to a relaxed evening. Choose gentle floral details and enjoy a lovely slice with your favourite drink.",
                "image": "img/celebration-cake-cosy-evening.jpg",
                "alt": "Celebration Cake styled for cosy evening",
                "theme": "Warm cocoa tones",
                "palette": "Chocolate · caramel · cream",
                "tags": [
                        "Fudgy brownie",
                        "Coffee pairing",
                        "Cosy sharing"
                ]
        },
        "Celebration Cakes|Birthday": {
                "title": "The Birthday Showstopper Cake",
                "detail": "Make the birthday memorable with a beautiful celebration cake, bright candles and joyful finishing touches. It is designed to take centre stage at the party.",
                "image": "img/celebration-cake-birthday.jpg",
                "alt": "Celebration Cake styled for birthday",
                "theme": "Birthday sparkle",
                "palette": "Blush · gold · confetti",
                "tags": [
                        "Birthday candles",
                        "Party-ready",
                        "Celebration finish"
                ]
        },
        "Celebration Cakes|Thoughtful Gift": {
                "title": "A Cake Made to Say Thank You",
                "detail": "A delicate celebration cake with elegant floral styling is a thoughtful way to show someone you care. Add a personal message for an extra-special surprise.",
                "image": "img/celebration-cake-thoughtful-gift.jpg",
                "alt": "Celebration Cake styled for thoughtful gift",
                "theme": "Gift-ready finish",
                "palette": "Soft pink · ivory · gold",
                "tags": [
                        "Thoughtful present",
                        "Gift styling",
                        "Sweet surprise"
                ]
        },
        "Celebration Cakes|Family Get-together": {
                "title": "The Family Celebration Centrepiece",
                "detail": "Gather the family around a generously sized celebration cake finished with fresh-looking details. It is a sweet centrepiece for sharing stories and happy moments.",
                "image": "img/celebration-cake-family-get-together.jpg",
                "alt": "Celebration Cake styled for family get-together",
                "theme": "Made to share",
                "palette": "Cocoa · vanilla · caramel",
                "tags": [
                        "Family sharing",
                        "Easy portions",
                        "Homemade joy"
                ]
        },
        "Celebration Cakes|Festive Celebration": {
                "title": "The Festive Frosted Cake",
                "detail": "Celebrate the season with a festive cake decorated in rich colours and cheerful seasonal details. A beautiful centrepiece for your holiday table.",
                "image": "img/celebration-cake-festive-celebration.jpg",
                "alt": "Celebration Cake styled for festive celebration",
                "theme": "Festive delight",
                "palette": "Deep chocolate · red · gold",
                "tags": [
                        "Seasonal styling",
                        "Festive colours",
                        "Holiday treat"
                ]
        },
        "Cupcakes|Cosy Evening": {
                "title": "Cupcakes for a Quiet Treat",
                "detail": "Settle into a cosy evening with soft, freshly frosted cupcakes. Their little swirls and bite-sized portions make a comforting treat with tea or coffee.",
                "image": "img/cupcakes-cosy-evening.jpg",
                "alt": "Cupcakes styled for cosy evening",
                "theme": "Warm cocoa tones",
                "palette": "Chocolate · caramel · cream",
                "tags": [
                        "Fudgy brownie",
                        "Coffee pairing",
                        "Cosy sharing"
                ]
        },
        "Cupcakes|Birthday": {
                "title": "Birthday Cupcake Party Box",
                "detail": "Add colour to the birthday table with a box of cupcakes topped with candles, sprinkles and playful frosting. Easy to serve and fun for every guest.",
                "image": "img/cupcakes-birthday.jpg",
                "alt": "Cupcakes styled for birthday",
                "theme": "Birthday sparkle",
                "palette": "Blush · gold · confetti",
                "tags": [
                        "Birthday candles",
                        "Party-ready",
                        "Celebration finish"
                ]
        },
        "Cupcakes|Thoughtful Gift": {
                "title": "A Sweet Cupcake Gift Box",
                "detail": "Surprise someone with a pretty selection of cupcakes, carefully arranged and ready to gift. A small, thoughtful gesture with a delicious personal touch.",
                "image": "img/cupcakes-thoughtful-gift.jpg",
                "alt": "Cupcakes styled for thoughtful gift",
                "theme": "Gift-ready finish",
                "palette": "Soft pink · ivory · gold",
                "tags": [
                        "Thoughtful present",
                        "Gift styling",
                        "Sweet surprise"
                ]
        },
        "Cupcakes|Family Get-together": {
                "title": "Cupcakes for the Whole Family",
                "detail": "Share a colourful cupcake selection at your family get-together. With individual portions and a mix of cheerful toppings, everyone can pick a favourite.",
                "image": "img/cupcakes-family-get-together.jpg",
                "alt": "Cupcakes styled for family get-together",
                "theme": "Made to share",
                "palette": "Cocoa · vanilla · caramel",
                "tags": [
                        "Family sharing",
                        "Easy portions",
                        "Homemade joy"
                ]
        },
        "Cupcakes|Festive Celebration": {
                "title": "Festive Swirl Cupcake Collection",
                "detail": "Bring festive cheer to the table with cupcakes decorated in seasonal colours and playful details. A joyful sweet bite for holiday gatherings.",
                "image": "img/cupcakes-festive-celebration.jpg",
                "alt": "Cupcakes styled for festive celebration",
                "theme": "Festive delight",
                "palette": "Deep chocolate · red · gold",
                "tags": [
                        "Seasonal styling",
                        "Festive colours",
                        "Holiday treat"
                ]
        },
        "Cookie Tin|Cosy Evening": {
                "title": "The Cosy Cookie Tin",
                "detail": "Open a pretty tin of assorted cookies for a relaxed evening at home. A mix of crunchy and buttery bites pairs perfectly with a warm cup of tea.",
                "image": "img/cookie-tin-cosy-evening.jpg",
                "alt": "Cookie Tin styled for cosy evening",
                "theme": "Warm cocoa tones",
                "palette": "Chocolate · caramel · cream",
                "tags": [
                        "Fudgy brownie",
                        "Coffee pairing",
                        "Cosy sharing"
                ]
        },
        "Cookie Tin|Birthday": {
                "title": "Birthday Cookie Tin Surprise",
                "detail": "Celebrate with a birthday-ready cookie tin filled with assorted homemade cookies. It is a lovely treat to share with guests or give to the birthday star.",
                "image": "img/cookie-tin-birthday.jpg",
                "alt": "Cookie Tin styled for birthday",
                "theme": "Birthday sparkle",
                "palette": "Blush · gold · confetti",
                "tags": [
                        "Birthday candles",
                        "Party-ready",
                        "Celebration finish"
                ]
        },
        "Cookie Tin|Thoughtful Gift": {
                "title": "A Thoughtful Cookie Tin Gift",
                "detail": "A beautifully packed cookie tin makes gifting simple and personal. Assorted cookies, a neat presentation and a ribbon finish create a sweet surprise.",
                "image": "img/cookie-tin-thoughtful-gift.jpg",
                "alt": "Cookie Tin styled for thoughtful gift",
                "theme": "Gift-ready finish",
                "palette": "Soft pink · ivory · gold",
                "tags": [
                        "Thoughtful present",
                        "Gift styling",
                        "Sweet surprise"
                ]
        },
        "Cookie Tin|Family Get-together": {
                "title": "The Family Sharing Cookie Tin",
                "detail": "Set out a generous cookie tin for everyone to enjoy together. A tempting assortment makes it easy for family and friends to reach for one more.",
                "image": "img/cookie-tin-family-get-together.jpg",
                "alt": "Cookie Tin styled for family get-together",
                "theme": "Made to share",
                "palette": "Cocoa · vanilla · caramel",
                "tags": [
                        "Family sharing",
                        "Easy portions",
                        "Homemade joy"
                ]
        },
        "Cookie Tin|Festive Celebration": {
                "title": "The Festive Cookie Tin Collection",
                "detail": "A festive tin filled with assorted cookies brings seasonal charm to your celebration. Decorative details and cheerful packaging make it ready for the holiday table.",
                "image": "img/cookie-tin-festive-celebration.jpg",
                "alt": "Cookie Tin styled for festive celebration",
                "theme": "Festive delight",
                "palette": "Deep chocolate · red · gold",
                "tags": [
                        "Seasonal styling",
                        "Festive colours",
                        "Holiday treat"
                ]
        },
        "Chocolate Cookie Balls|Cosy Evening": {
                "title": "Chocolate Bites for a Cosy Night",
                "detail": "Enjoy bite-sized chocolate cookie balls during a quiet evening in. Their rich cocoa coating and soft centre make a lovely little treat to share.",
                "image": "img/chocolate-cookie-balls-cosy-evening.jpg",
                "alt": "Chocolate Cookie Balls styled for cosy evening",
                "theme": "Warm cocoa tones",
                "palette": "Chocolate · caramel · cream",
                "tags": [
                        "Fudgy brownie",
                        "Coffee pairing",
                        "Cosy sharing"
                ]
        },
        "Chocolate Cookie Balls|Birthday": {
                "title": "Birthday Chocolate Pop Bites",
                "detail": "Give the birthday table a playful touch with chocolate cookie balls finished with colourful sprinkles and delicate drizzles. Small, celebratory bites for every guest.",
                "image": "img/chocolate-cookie-balls-birthday.jpg",
                "alt": "Chocolate Cookie Balls styled for birthday",
                "theme": "Birthday sparkle",
                "palette": "Blush · gold · confetti",
                "tags": [
                        "Birthday candles",
                        "Party-ready",
                        "Celebration finish"
                ]
        },
        "Chocolate Cookie Balls|Thoughtful Gift": {
                "title": "A Sweet Little Chocolate Gift",
                "detail": "Present a box of chocolate cookie balls as a thoughtful gift. Each bite-sized treat is neatly arranged for a simple, chocolate-filled surprise.",
                "image": "img/chocolate-cookie-balls-thoughtful-gift.jpg",
                "alt": "Chocolate Cookie Balls styled for thoughtful gift",
                "theme": "Gift-ready finish",
                "palette": "Soft pink · ivory · gold",
                "tags": [
                        "Thoughtful present",
                        "Gift styling",
                        "Sweet surprise"
                ]
        },
        "Chocolate Cookie Balls|Family Get-together": {
                "title": "A Platter of Chocolate Sharing Bites",
                "detail": "Make family time sweeter with a platter of chocolate cookie balls for everyone to enjoy. Their bite-sized shape is perfect for passing around.",
                "image": "img/chocolate-cookie-balls-family-get-together.jpg",
                "alt": "Chocolate Cookie Balls styled for family get-together",
                "theme": "Made to share",
                "palette": "Cocoa · vanilla · caramel",
                "tags": [
                        "Family sharing",
                        "Easy portions",
                        "Homemade joy"
                ]
        },
        "Chocolate Cookie Balls|Festive Celebration": {
                "title": "Festive Chocolate Cookie Ball Box",
                "detail": "Celebrate the season with chocolate cookie balls dressed in festive sprinkles and rich cocoa tones. A cheerful addition to your holiday dessert spread.",
                "image": "img/chocolate-cookie-balls-festive-celebration.jpg",
                "alt": "Chocolate Cookie Balls styled for festive celebration",
                "theme": "Festive delight",
                "palette": "Deep chocolate · red · gold",
                "tags": [
                        "Seasonal styling",
                        "Festive colours",
                        "Holiday treat"
                ]
        }
};
        var result = document.getElementById('bake-result');
        var placeholder = document.getElementById('bake-placeholder');
        var studioTimers = [];
        var studioRun = 0;
        var studioBusy = false;
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        function clearStudioRun() {
            studioTimers.forEach(function(timer) { window.clearTimeout(timer); });
            studioTimers = [];
            if (result) result.querySelectorAll('.studio-magic-particles').forEach(function(node) { node.remove(); });
        }
        function studioLater(fn, delay, runId) {
            var timer = window.setTimeout(function() {
                studioTimers = studioTimers.filter(function(item) { return item !== timer; });
                if (runId === studioRun) fn();
            }, delay);
            studioTimers.push(timer);
            return timer;
        }
        function studioSlug(value) {
            return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        }
        function loaderMarkup(treatSlug) {
            var visuals = {
                'brownie-slab': '<span class="loader-chocolate"></span>',
                'celebration-cakes': '<span class="loader-candle"><i></i></span>',
                'cupcakes': '<span class="loader-sprinkles"><i></i><i></i><i></i><i></i><i></i></span>',
                'cookie-tin': '<span class="loader-tin"><i></i></span>',
                'chocolate-cookie-balls': '<span class="loader-balls"><i></i><i></i><i></i></span>'
            };
            return '<div class="studio-loader '+treatSlug+'" role="status"><div class="studio-loader-art">'+(visuals[treatSlug] || visuals['brownie-slab'])+'</div><p class="mb-0">Preparing your <strong class="loader-treat"></strong> for <strong class="loader-occasion"></strong><span class="studio-loader-dots">...</span></p></div>';
        }
        function magicMarkup(occasionLabel) {
            var type = {
                'Birthday': 'confetti',
                'Festive Celebration': 'gold',
                'Cosy Evening': 'steam',
                'Family Get-together': 'hearts',
                'Thoughtful Gift': 'gift'
            }[occasionLabel] || 'gold';
            var count = window.matchMedia && window.matchMedia('(max-width: 767px)').matches ? 7 : 13;
            var particles = '';
            for (var i = 0; i < count; i++) particles += '<i style="--i:'+i+'"></i>';
            return '<div class="studio-magic-particles magic-'+type+'" aria-hidden="true">'+particles+(type === 'gift' ? '<span class="magic-ribbon"></span>' : '')+'</div>';
        }
        function renderStudioIdea() {
            var treatLabel = treatSelect.options[treatSelect.selectedIndex].text;
            var occasionKeys = ['Cosy Evening', 'Birthday', 'Thoughtful Gift', 'Family Get-together', 'Festive Celebration'];
            var occasionLabel = occasionKeys[occasionSelect.selectedIndex];
            var idea = studioIdeas[treatLabel + '|' + occasionLabel];
            if (!idea || studioBusy) return;

            clearStudioRun();
            var runId = ++studioRun;
            studioBusy = true;
            inspireButton.disabled = true;
            inspireButton.classList.add('is-working');
            inspireButton.setAttribute('aria-busy', 'true');
            if (placeholder) placeholder.hidden = true;
            var hadPreviousOutput = !result.hidden && !!result.querySelector('.studio-result-grid');
            result.hidden = false;
            if (hadPreviousOutput) {
                result.className = 'studio-result mt-4 studio-previous-leaving';
                studioLater(showAnticipationLoader, 140, runId);
            } else {
                showAnticipationLoader();
            }
            function showAnticipationLoader() {
                if (runId !== studioRun) return;
                result.className = 'studio-result mt-4 studio-stage-anticipation';
                result.innerHTML = loaderMarkup(studioSlug(treatLabel));
                result.querySelector('.loader-treat').textContent = treatLabel;
                result.querySelector('.loader-occasion').textContent = occasionLabel;
            }

            var image = new Image();
            image.src = idea.image;
            var imageReady = new Promise(function(resolve) {
                if (image.complete && image.naturalWidth) resolve();
                else { image.onload = resolve; image.onerror = resolve; }
            });
            var startAt = Date.now();
            imageReady.then(function() {
                var wait = Math.max(0, 1200 - (Date.now() - startAt));
                studioLater(function() {
                    if (reduceMotion) {
                        revealStudioIdea(idea, treatLabel, occasionLabel, runId, true);
                        finishStudioSequence(runId, 250);
                        return;
                    }
                    var activeLoader = result.querySelector('.studio-loader');
                    if (activeLoader) activeLoader.classList.add('studio-loader-leaving');
                    studioLater(function() {
                        revealStudioIdea(idea, treatLabel, occasionLabel, runId, false);
                        // Occasion magic begins with the image reveal and runs for two seconds.
                        studioLater(function() { result.classList.remove('studio-magic-active'); result.querySelectorAll('.studio-magic-particles').forEach(function(node) { node.remove(); }); }, 2000, runId);
                        finishStudioSequence(runId, 2000);
                    }, 180, runId);
                }, wait, runId);
            });

            function finishStudioSequence(id, duration) {
                studioLater(function() {
                    if (id !== studioRun) return;
                    result.classList.add('studio-living');
                    studioBusy = false;
                    inspireButton.disabled = false;
                    inspireButton.classList.remove('is-working');
                    inspireButton.removeAttribute('aria-busy');
                }, duration, id);
            }
            function revealStudioIdea(data, treat, occasion, id, simple) {
                if (id !== studioRun) return;
                var message = 'Hi Noor Bakers! I would like to enquire about ' + treat + ' for ' + occasion.toLowerCase() + '. Idea: ' + data.title + '. Please share the available customisation and price.';
                var waLink = 'https://wa.me/919342767080?text=' + encodeURIComponent(message);
                var sentences = data.detail.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [data.detail];
                var description = sentences.map(function(line, index) { return '<span class="studio-description-line" style="--line:'+index+'">'+line.trim()+'</span>'; }).join(' ');
                var words = data.title.split(/\s+/).map(function(word, index) { return '<span class="studio-title-word" style="--word:'+index+'">'+word+'</span>'; }).join(' ');
                var occasionClass = occasion === 'Birthday' ? 'studio-occasion-birthday' :
                    occasion === 'Festive Celebration' ? 'studio-occasion-festive' :
                    occasion === 'Cosy Evening' ? 'studio-occasion-cosy' :
                    occasion === 'Family Get-together' ? 'studio-occasion-family' : 'studio-occasion-gift';
                result.className = 'studio-result mt-4 '+occasionClass+(simple ? ' studio-simple-reveal' : ' studio-stage-reveal studio-magic-active');
                result.innerHTML = '<div class="studio-result-grid"><div class="studio-image-wrap"><img class="studio-result-image" src="'+data.image+'" alt="'+data.alt+'" loading="eager"><div class="studio-image-glow"></div>'+ (simple ? '' : magicMarkup(occasion)) +'</div>'+
                    '<div class="studio-result-copy"><span class="text-primary text-uppercase small fw-bold">Your Noor Bakers idea</span><h3 class="mt-2 studio-animated-title">'+words+'</h3><p class="mb-2 studio-animated-description">'+description+'</p>'+
                    '<span class="studio-tag">'+data.theme+'</span><span class="studio-tag">'+data.palette+'</span><div class="mt-3">'+data.tags.map(function(tag) { return '<span class="studio-tag">'+tag+'</span>'; }).join('')+'</div>'+
                    '<a class="btn btn-primary studio-order-btn mt-3" href="'+waLink+'" target="_blank" rel="noopener noreferrer"><i class="fab fa-whatsapp"></i> Order This Idea</a><p class="small text-muted mt-2 mb-0">Inspiration preview only. Final design, availability and price can be confirmed with Noor Bakers.</p></div></div>';
                var shownImage = result.querySelector('.studio-result-image');
                if (!simple && shownImage) {
                    shownImage.addEventListener('mousemove', function(event) {
                        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                            var rect = shownImage.getBoundingClientRect();
                            var x = (event.clientX - rect.left) / rect.width - .5;
                            var y = (event.clientY - rect.top) / rect.height - .5;
                            shownImage.style.setProperty('--tilt-x', (-y * 12) + 'deg');
                            shownImage.style.setProperty('--tilt-y', (x * 12) + 'deg');
                        }
                    });
                    shownImage.addEventListener('mouseleave', function() {
                        shownImage.style.setProperty('--tilt-x', '0deg');
                        shownImage.style.setProperty('--tilt-y', '0deg');
                    });
                }
            }
        }

        // Create is the only action that starts or replays the reveal sequence.
        if (inspireButton) {
            inspireButton.addEventListener('click', function() {
                if (studioBusy) return;
                inspireButton.classList.remove('studio-ripple');
                void inspireButton.offsetWidth;
                inspireButton.classList.add('studio-ripple');
                renderStudioIdea();
            });
        }
        // Selector changes intentionally do not modify an already-created result.

    }

    
})(jQuery);

