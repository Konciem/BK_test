(function () {
    var data = {};
    var unaskedQuestions = [];
    var mixedAnswers = [];
    var currentCategoryIndex = -1;
    var letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'];
    var points = 0;
    var questionsAskedNum = 0;
    var currentQuestionData = null;
    
    var totalQuestionsInCategory = 0;
    var currentQuestionNumber = 0;

    function shuffleArray(array) {
        for (var i = array.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = array[i];
            array[i] = array[j];
            array[j] = temp;
        }
        return array;
    }

    function byId(id) {
        return document.getElementById(id);
    }

    function changeCategory(categoryIndex) {
        currentCategoryIndex = categoryIndex;
        unaskedQuestions = data.categories[categoryIndex].questions.slice();
        
        totalQuestionsInCategory = unaskedQuestions.length;
        currentQuestionNumber = 0;
    }

    function resetAnswersVisuals() {
        var rows = document.querySelectorAll('#answers tr');
        rows.forEach(function (row) {
            row.classList.remove('ok', 'wrong');
        });
    }

    function drawQuestion(categoryIndex) {
        var questionText = byId('question-text');
        var questionCode = byId('question-code');
        var answersTable = byId('answers');
        var questionPanel = document.querySelector('.question-panel');
        var sendButton = byId('send');
        var sideNumber = document.querySelector('.side-box em');

        if (categoryIndex !== '-1' && categoryIndex !== -1) {
            if (currentCategoryIndex !== categoryIndex) {
                changeCategory(categoryIndex);
            }

            if (unaskedQuestions.length > 0) {
                var questionIndex = Math.floor(Math.random() * unaskedQuestions.length);
                currentQuestionData = unaskedQuestions[questionIndex];
                
                currentQuestionNumber++;
                if (sideNumber) {
                    sideNumber.textContent = currentQuestionNumber;
                }
                byId('points').innerHTML = currentQuestionNumber + '/' + totalQuestionsInCategory;
                
                questionText.textContent = currentQuestionData.question;

                if (currentQuestionData.code) {
                    questionCode.textContent = currentQuestionData.code;
                    questionCode.style.display = 'block';
                } else {
                    questionCode.textContent = '';
                    questionCode.style.display = 'none';
                }

                answersTable.innerHTML = '';

                mixedAnswers = shuffleArray(currentQuestionData.answers.slice()).slice(0, 10);

                for (var i = 0; i < mixedAnswers.length; i++) {
                    var row = document.createElement('tr');
                    var firstCell = document.createElement('td');
                    firstCell.innerHTML = '<input type="checkbox" value="' + i + '" />&nbsp;&nbsp;' + letters[i] + '.';
                    var secondCell = document.createElement('td');
                    var answerParagraph = document.createElement('p');
                    answerParagraph.textContent = mixedAnswers[i].answer;
                    secondCell.appendChild(answerParagraph);
                    row.appendChild(firstCell);
                    row.appendChild(secondCell);
                    answersTable.appendChild(row);
                }

                questionPanel.style.display = 'block';
                unaskedQuestions.splice(questionIndex, 1);
            } else {
                questionText.innerHTML = '<b>To już wszystkie pytania z tej kategorii!</b>';
                questionCode.style.display = 'none';
                answersTable.innerHTML = '';
                sendButton.disabled = true;
            }
        } else {
            questionText.innerHTML = '';
            questionCode.style.display = 'none';
            answersTable.innerHTML = '';
            questionPanel.style.display = 'none';
        }
    }

    byId('categories').addEventListener('change', function () {
        byId('correct-answers-box').style.display = 'none';
        drawQuestion(this.value);
        byId('grade').textContent = '0%';
        questionsAskedNum = points = 0;
        byId('send').disabled = false;
        resetAnswersVisuals();
    });

    byId('next').addEventListener('click', function () {
        byId('correct-answers-box').style.display = 'none';
        drawQuestion(byId('categories').value);
        byId('send').disabled = false;
        resetAnswersVisuals();
    });

    byId('reset').addEventListener('click', function () {
        byId('correct-answers-box').style.display = 'none';
        changeCategory(byId('categories').value);
        drawQuestion(byId('categories').value);
        byId('send').disabled = false;
        byId('grade').textContent = '0%';
        
        currentQuestionNumber = 0;
        byId('points').textContent = '0/' + totalQuestionsInCategory;
        
        questionsAskedNum = 0;
        points = 0;
        resetAnswersVisuals();
    });

    byId('send').addEventListener('click', function () {
        this.disabled = true;

        if (!currentQuestionData) {
            return;
        }

        var checkboxes = document.querySelectorAll('#answers input[type="checkbox"]');
        checkboxes.forEach(function (checkbox, index) {
            questionsAskedNum++;
            var row = checkbox.closest('tr');
            if (checkbox.checked !== mixedAnswers[index].value) {
                row.classList.remove('ok');
                row.classList.add('wrong');
            } else {
                points++;
                row.classList.remove('wrong');
                row.classList.add('ok');
            }
        });
        
        byId('grade').textContent = (100 * points / questionsAskedNum).toFixed(1) + '%';

        var correctAnswersText = mixedAnswers.filter(function (answer) {
            return answer.value;
        }).map(function (item) {
            return item.answer;
        }).join(', ');

        byId('correct-answers').textContent = correctAnswersText;
        var noteEl = byId('question-note');
        if (currentQuestionData.note) {
            noteEl.textContent = currentQuestionData.note;
            noteEl.style.display = 'block';
        } else {
            noteEl.textContent = '';
            noteEl.style.display = 'none';
        }
        byId('correct-answers-box').style.display = 'block';
    });

    document.addEventListener('DOMContentLoaded', function () {
        fetch('./js/questions.json')
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('Nie udało się pobrać pytań');
                }
                return response.json();
            })
            .then(function (loadedData) {
                data = loadedData || { categories: [] };

                var allQuestions = [];
                for (var i = 0; i < data.categories.length; i++) {
                    for (var j = 0; j < data.categories[i].questions.length; j++) {
                        var questionObj = data.categories[i].questions[j];
                        var changedAnswers = [];
                        
                        for (var k = 0; k < questionObj.answers.length; k++) {
                            changedAnswers.push({
                                answer: questionObj.answers[k],
                                value: questionObj.values[k]
                            });
                        }
                        data.categories[i].questions[j].answers = changedAnswers;
                        allQuestions.push(data.categories[i].questions[j]);
                    }
                }

                if (data.categories.length > 1) {
                    data.categories.unshift({
                        name: '0. Wszystkie działy',
                        questions: allQuestions
                    });
                }

                var categoriesAmount = data.categories.length;
                var categoriesSelect = byId('categories');
                for (var i = 0; i < categoriesAmount; i++) {
                    var option = document.createElement('option');
                    option.value = i;
                    option.textContent = data.categories[i].name;
                    categoriesSelect.appendChild(option);
                }

                if (categoriesAmount > 0) {
                    categoriesSelect.value = '0';
                    categoriesSelect.dispatchEvent(new Event('change'));
                }
            })
            .catch(function (error) {
                console.error(error);
                byId('question-text').innerHTML = '<b>Nie udało się załadować pytań.</b>';
                byId('answers').innerHTML = '';
                document.querySelector('.question-panel').style.display = 'block';
            });
    });
})();