<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $mailSubject }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F7F5;font-family:Inter,Arial,Helvetica,sans-serif;color:#1C1C1C;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:20px;border:1px solid #E5E3E0;overflow:hidden;">
                    <tr>
                        <td style="background:#1C1C1C;padding:24px 32px;color:#FFFFFF;">
                            <span style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">
                                Nashwan <span style="color:#D10101;">Immobilien</span>
                            </span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px;">
                            <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#1C1C1C;">
                                {{ $heading }}
                            </h1>
                            <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#4A4846;white-space:pre-line;">
                                {{ $bodyText }}
                            </p>

                            @if (! empty($details))
                                <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF9F7;border:1px solid #E5E3E0;border-radius:12px;padding:16px;margin-bottom:24px;">
                                    @foreach ($details as $label => $value)
                                        <tr>
                                            <td style="padding:6px 8px;font-size:12px;font-weight:700;color:#8E8B85;width:40%;vertical-align:top;">
                                                {{ $label }}
                                            </td>
                                            <td style="padding:6px 8px;font-size:13px;font-weight:600;color:#1C1C1C;vertical-align:top;">
                                                {{ $value }}
                                            </td>
                                        </tr>
                                    @endforeach
                                </table>
                            @endif

                            @if ($actionLabel && $actionUrl)
                                <p style="margin:0 0 24px;">
                                    <a href="{{ $actionUrl }}" style="display:inline-block;padding:12px 26px;background:#D10101;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:14px;font-weight:700;">
                                        {{ $actionLabel }}
                                    </a>
                                </p>
                            @endif

                            <hr style="border:none;border-top:1px solid #E5E3E0;margin:24px 0;">
                            <p style="margin:0;font-size:12px;color:#8E8B85;line-height:1.6;">
                                <strong>Nashwan Immobilien</strong><br>
                                Hinter Den Bergen 14A, 68766 Hockenheim<br>
                                Tel: <span dir="ltr">+49 176 63262176</span> · E-Mail: info@nashwan-immobilien.de
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
