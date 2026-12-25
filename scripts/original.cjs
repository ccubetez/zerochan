const seeds = [
  [1, 'a', 'headphones',
    ['Киберпанк 90-х', '90s cyberpunk'],
    ['Рисую обложку для кассеты. Кидайте любимые кадры из старого аниме, хочу собрать рефы.',
     'Drawing a cover for a mixtape. Drop your favorite old anime stills for my reference folder.'],
    [
      ['В «Призраке в доспехах» есть целый кусок, где просто показывают город под музыку. Любой кадр оттуда.', 'That whole stretch of Ghost in the Shell where it’s just music and the city. Any frame from that.'],
      ['А что на кассете?', 'What’s on the tape?'],
      ['Драм-н-бейс с ночных эфиров. Отец записывал с радио, я теперь пытаюсь найти названия треков.', 'Late-night drum and bass. Dad taped it off the radio and now I’m trying to ID the tracks.', 2],
      ['Тогда посмотри клип Extra у Ken Ishii. Там и красный прямо твой.', 'Look up the video for Ken Ishii’s Extra in that case. Even the red is spot on.', 3],
      ['У неё провод от наушников так удачно уходит за край. Можно пустить его по корешку на оборот.', 'Love how the headphone cable runs off the edge. You could wrap it around the spine onto the back.'],
      ['А на обороте он втыкается в плеер. Всё, так и сделаю.', 'And it plugs into a Walkman on the back. Okay, I’m doing this.', 5],
      ['Ещё Armitage III. Особенно первая серия, там отличный свет.', 'Armitage III too. The lighting in the first episode is gorgeous.']
    ]],
  [2, 'pixel', 'coast',
    ['Лето в пикселях', 'Summer in pixels'],
    ['Уже неделю рисую одну остановку у моря. Покажите места, куда хочется сбежать на лето.',
     'Spent a week on this one stop by the sea. Show me your pixel art summer escapes.'],
    [
      ['Я этот поезд слышу.', 'I can hear this train.'],
      ['Сколько цветов ушло на воду? На телефоне кажется, что всего три.', 'How many colors did you use for the water? Looks like three on my phone.'],
      ['Четыре и белый для бликов. Самый тёмный синий ещё и в тенях на крышах.', 'Four plus white for the glints. The darkest blue doubles as the shadows on the rooftops.', 2],
      ['А если уехать в другую сторону, у меня там лес и один очень терпеливый рыцарь.', 'Take the train the other way and you’ll find my forest and one very patient knight.', 0, 'knight'],
      ['Хочется гифку, где всё стоит на месте, а море чуть шевелится.', 'I want a GIF where everything stays still except the water.'],
      ['Уже двигаю блики. Теперь надо отучить их моргать одновременно.', 'Working on the glints. Just have to get them to stop blinking in unison.', 5]
    ]],
  [3, 'gen', 'waves',
    ['Flow fields на p5.js', 'Flow fields in p5.js'],
    ['Пустил 800 линий по полю шума. Как вы добиваетесь таких складок, чтобы не было каши?',
     'Sent 800 lines through a noise field. How do you get tight folds without all the clutter?'],
    [
      ['Я ставлю точки старта вдоль одной кривой. Случайные точки по всему холсту дают слишком много пересечений.', 'I seed along a single curve. Scattering the starts across the canvas gives me too many crossings.'],
      ['А с краями что делаешь? У меня там всё обрывается.', 'How do you handle the edges? Mine all cut off.', 1],
      ['Считаю поле чуть шире кадра и потом обрезаю. Процентов десять с каждой стороны.', 'I run the field past the frame and crop it. About ten percent extra on each side.', 2],
      ['Попробуй гасить линию, когда рядом уже прошли три другие. У меня так появились просветы.', 'Try fading a line once three others have passed nearby. That gave mine a bit of breathing room.'],
      ['Похоже на свет от фар сквозь занавеску.', 'Looks like headlights through a curtain.'],
      ['С одной кривой сработало! Теперь как будто можно за край потянуть и всё распустится.', 'The single curve trick worked! Now it looks like you could pull one end and unravel it all.', 1],
      ['Сохрани сид, пока не нажал обновить. Говорю как человек, который нажал.', 'Save that seed before you hit refresh. Speaking as someone who hit refresh.'],
      ['У меня сид теперь прямо в имени файла. Тоже нажимал.', 'I put the seed right in the filename now. I’ve hit refresh too.', 7]
    ]],
  [4, 'b', 'cat',
    ['Кототред на 0,5×', 'Cats at 0.5×'],
    ['Вышел поснимать траву на ширик. Трава в кадре есть. Жду ваши самые нелепые фото котов.',
     'Went out to shoot the grass with a wide lens. Technically got the grass. Send cat pics.'],
    [
      ['Это он в глазок смотрит, открывай.', 'That’s him looking through the peephole. Let him in.'],
      ['На секунду показалось, что он сейчас понюхает экран.', 'For a second I thought he was going to sniff my screen.'],
      ['Он лизнул объектив. Следующий кадр получился в жанре акварели.', 'He licked the lens. The next shot was a watercolor.', 2],
      ['Мой принципиально сидит спиной. Даже когда рисую его по памяти.', 'Mine insists on facing away. Even when I draw him from memory.', 0, 'desk'],
      ['Как зовут этого носатого?', 'What’s this magnificent nose called?'],
      ['Пульт. Вечно теряется в диване.', 'Remote. We keep losing him in the couch.', 5]
    ]],
  [5, 'photo', 'gas',
    ['Ночная смена', 'Night shift'],
    ['Пережидал дождь на заправке, а тут подъехала она. Делитесь ночными снимками с дороги.',
     'Waited out the rain at a gas station and this rolled in. Let’s see your night drives.'],
    [
      ['Отражение задних фар прямо до края кадра. Удачно встал.', 'The taillight reflections go all the way to the edge of the frame. Nice spot.'],
      ['С рук или штатив?', 'Handheld or tripod?'],
      ['С капота. Подложил под камеру свёрнутую толстовку.', 'Off the hood of my car, with a rolled-up sweatshirt under the camera.', 2]
    ]],
  [6, 'art', 'chrome',
    ['Хром из нулевых', 'Y2K chrome'],
    ['Хотел сделать логотип для диска, а вышел босс из аркады. Кто ещё балуется хромом?',
     'Tried to make a logo for a CD and got an arcade boss instead. Anyone else into chrome?'],
    [
      ['Вижу обложку сборника с драйверами за 2003 год. В хорошем смысле.', 'Looks like the cover of a 2003 driver CD. High praise.'],
      ['Чем светил? Белые полосы очень чистые.', 'What’s the lighting setup? Those white streaks are so clean.'],
      ['Две длинные белые плоскости и синяя за спиной. Кручу их дольше, чем леплю саму форму.', 'Two long white planes and a blue one behind it. I spend longer moving those than sculpting.', 2]
    ]],
  [7, 'art', 'stairs',
    ['Места, которых нет', 'Places that don’t exist'],
    ['Мне уже дважды снился бассейн без выхода. Собрал по памяти в Blender. Что вам снится?',
     'I keep dreaming of a pool with no way out. Rebuilt it from memory in Blender. Your turn.'],
    [
      ['Торговый центр, где все эскалаторы идут вниз.', 'A shopping mall where all the escalators go down.'],
      ['Теперь понятно, откуда у бассейна столько посетителей.', 'So that’s where all the swimmers come from.', 1],
      ['Вот такое море. И всё время кажется, что кольцо медленно катится к берегу.', 'An ocean like this. I always get the feeling the ring is slowly rolling toward the shore.', 0, 'ring']
    ]],
  [8, 'dev', 'terminal',
    ['Где вы пишете код?', 'Where do you code?'],
    ['Вернул на стол старый монитор. Для кода тесно, зато логи на нём прекрасны. Ваши сетапы?',
     'Put the old CRT back on my desk. Too cramped for code, perfect for logs. Show your setup.'],
    [
      ['Сначала хотел прибраться, потом решил показать только клавиатуру.', 'I was going to clean up. Decided to just show the keyboard instead.', 0, 'keyboard'],
      ['У меня на втором экране обычно одна вкладка с документацией и двадцать три с поиском той же ошибки.', 'My second monitor has one tab of docs and twenty-three searches for the same error.'],
      ['А на первом сама ошибка?', 'And the first one has the error?', 2],
      ['Стабильно.', 'Without fail.', 3]
    ]],
  [9, 'pixel', 'knight',
    ['Во что играем? В своё!', 'Show your indie game'],
    ['У моего рыцаря пока два навыка. Ходить и красиво стоять на ветру. Что вы сейчас делаете?',
     'My knight has two skills so far. Walking and looking good in the wind. What are you making?'],
    [
      ['Три недели делаю рыбалку для игры, в которой вообще не было воды.', 'Three weeks into a fishing mechanic for a game that didn’t even have water.'],
      ['Плащ отдельно от спрайта?', 'Is the cape a separate sprite?'],
      ['Да, у него четыре кадра на ветру и один очень грустный в пещере.', 'Yep. Four frames in the wind and one very sad frame in caves.', 2]
    ]],
  [10, 'tez', 'ring',
    ['Арт целиком на Tezos', 'Art fully on Tezos'],
    ['Хочу уместить сцену с кольцом в пару килобайт кода. Покажите свои маленькие ончейн-работы.',
     'Trying to fit this ring scene into a few kilobytes of code. Show me your tiny on-chain art.'],
    [
      ['Само кольцо влезет. Интересно, сколько займёт море.', 'The ring will fit. I’m curious how much room the sea takes up.'],
      ['Пока море съедает больше половины. Думаю добавить тумана.', 'The sea takes up more than half of it so far. Thinking of adding fog.', 1],
      ['Туман как способ сжатия данных. Записываю.', 'Fog as a compression technique. Taking notes.', 2]
    ]],
  [11, 'a', 'desk',
    ['Аниме на тихий вечер', 'A quiet night in'],
    ['Хочу сериал, где полсерии пьют чай, а вторую половину идёт дождь. Что посмотреть?',
     'Looking for a show where they drink tea for half the episode and it rains for the rest.'],
    [
      ['Aria the Animation. Только вместо чая иногда кофе.', 'Aria the Animation. Sometimes the tea is coffee.'],
      ['Попробуй «Записки о поездке в Йокогаму». Там даже торопиться смотреть не хочется.', 'Try Yokohama Kaidashi Kikou. It makes you want to take your time watching it.']
    ]],
  [12, 'dev', 'terrain',
    ['Горы в 40 строк', 'Mountains in 40 lines'],
    ['Поспорили, кто напишет пейзаж покороче на чистом JS. У кого что влезает в 40 строк?',
     'A friend and I are golfing landscapes in vanilla JS. What can you fit into 40 lines?'],
    [
      ['Если отключить переносы, у меня в одну целая планета влезает.', 'Turn off word wrap and I can fit a planet into one.'],
      ['Тогда меняем правила. Считаем байты.', 'Right, new rule. We count bytes.', 1],
      ['А можно просто закат? Я все сорок потратил на облака.', 'Can I just do a sunset? Spent all forty on clouds.']
    ]],
  [13, 'photo', 'fog',
    ['Пока держится туман', 'Before the fog lifts'],
    ['В шесть утра в лесу уже кто-то был. Этот кадр оставил в ч/б. Цвет здесь вообще нужен?',
     'Someone beat me to the woods at six this morning. Kept this one in B&W. Would you add color?'],
    [
      ['Я бы оставил как есть. Человека только со второго раза замечаешь, и в этом весь кайф.', 'Keep it. Took me a second look to spot the person, and that’s what I love about it.'],
      ['Чуть-чуть холодного оттенка в тенях, и всё.', 'Just a hint of blue in the shadows.']
    ]],
  [14, 'gen', 'bubbles',
    ['Мыльный шейдер', 'Soap film shader'],
    ['Убил выходные на эти пузыри. В движении ещё похожи на мыло, а в статике уже стекло?',
     'Spent the weekend on these bubbles. They look soapy in motion. Too glassy in a still?'],
    [
      ['Правый прямо мыльный. На остальных мне не хватает разводов.', 'The one on the right looks like soap. The others could use a few more swirls.'],
      ['Попробую пустить цвет по спирали к нижнему краю.', 'I’ll try winding the colors down toward the bottom edge.', 1]
    ]],
  [15, 'b', 'keyboard',
    ['Чем вы стучите?', 'What’s on your desk?'],
    ['Собрал первую механику. Теперь у меня осталась коробка лишних клавиш. Это проходит?',
     'Built my first mechanical keyboard. I have a box of spare keycaps now. Does this pass?'],
    [
      ['Да. Потом остаётся коробка лишних клавиатур.', 'Yes. Then you have a box of spare keyboards.'],
      ['У меня из такой коробки получился отдельный блок для горячих клавиш в редакторе.', 'I turned my box of spares into a little macro pad for my editor.']
    ]],
  [16, 'tez', 'home',
    ['Идеи для ZEROCHAN', 'Ideas for ZEROCHAN'],
    ['Что первым делом попробуем на Tezos X? Я за тред, где каждый дорисовывает один пиксель.',
     'What should we try first on Tezos X? I vote for a thread where everyone adds one pixel.'],
    [
      ['Хочу смотреть, как менялся рисунок, листая тред по ответам.', 'I’d love to scrub through the replies and watch the drawing evolve.'],
      ['И чтобы можно было продолжить с любого старого кадра.', 'And start a new branch from any old frame.', 1],
      ['Только давайте начнём с холста 16 на 16. Я хочу дожить до конца треда.', 'Let’s start with a 16 by 16 canvas. I’d like to live to see it finished.']
    ]]
];

// Работы, приложенные к ответам.
seeds[0][5].splice(1, 0, ['Вот мой набросок. Тоже собираю всё с мокрым асфальтом и синим светом.', 'Here’s my sketch. Also collecting anything with wet asphalt and blue light.', 1, 'bike']);
for (const r of seeds[0][5].slice(2)) if (r[2] >= 2) r[2]++;
seeds[0][5].push(['Пробовал передать такой же свет на стекле шлема.', 'Tried to catch that same light across a visor.', 2,'pilot'], ['А я за старые ангары. Все эти тросы и лестницы можно разглядывать часами.', 'I love the old hangars. Could spend hours looking at the cables and ladders.',0,'mech']);
seeds[1][5].push(['Мой путь домой в августе. Даже сейчас слышу сверчков.', 'My ride home in August. Can still hear the crickets.',0,'fields']);
seeds[2][5].push(['Я разделил поле на два слоя и пустил линии навстречу друг другу.', 'I split the field in two and ran the lines in opposite directions.',0,'yarn']);
seeds[3][5].push(['Если вынуть один журнал, будет нападение.', 'Touch any one of these magazines and he strikes.',0,'eyes']);
module.exports=seeds;
