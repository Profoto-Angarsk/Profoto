<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer/PHPMailer.php';
require 'PHPMailer/SMTP.php';
require 'PHPMailer/Exception.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $copies = $_POST['copies'];
    $pages = $_POST['pages'];
    $color = $_POST['color'];
    $total = $_POST['total'];
    $phone = $_POST['phone'];

   

    // Проверка на пустые поля
    if (empty($copies) || empty($pages) || empty($color) || empty($total) || empty($phone)) {
        header('Content-Type: application/json', true, 400);
        echo json_encode(["status" => "error", "message" => "Заполните все поля"]);
        exit;
    }

    // Создаем экземпляр PHPMailer
    $mail = new PHPMailer(true);

    try {

        // Настройки сервера
        $mail->isSMTP();
        $mail->Host = 'smtp.yandex.ru';
        $mail->SMTPAuth = true;
        $mail->Username = 'Le0n34@yandex.ru'; // Ваш email
        $mail->Password = 'rfjvbbdlrljxynqk'; // Ваш пароль приложения
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port = 465;


        // Получатель и отправительD
        $mail->setFrom('Le0n34@yandex.ru', 'Profoto');
        $mail->addAddress('Le0n41@yandex.ru');



        // Тема и текст письма
        $mail->Subject = 'Новый заказ на фотопечать';
        $mail->Body = "
Копий: $copies
Страниц: $pages
Цветность: $color
Сумма: $total ₽
Телефон: $phone
";

        $mail->SMTPOptions = array(
            'ssl' => array(
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => true
            )
        );


        $mail->addAttachment(
            $_FILES['scanFile']['tmp_name'],
            $_FILES['scanFile']['name']
        );

        // Отправляем письмо
        if ($mail->send()) {
            header('Content-Type: application/json');
            echo json_encode(["status" => "success"]);
        } else {
            header('Content-Type: application/json', true, 500);
            echo json_encode(["status" => "error", "message" => "Не удалось отправить письмо"]);
        }

    } catch (Exception $e) {
        header('Content-Type: application/json', true, 500);
        echo json_encode(["status" => "error", "message" => "Ошибка отправки: " . $mail->ErrorInfo]);
    }
} else {
    header('Content-Type: application/json', true, 405);
    echo json_encode(["status" => "error", "message" => "Неверный метод запроса"]);
}

?>
