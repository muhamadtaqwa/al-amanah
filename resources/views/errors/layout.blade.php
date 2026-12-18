<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('code') - @yield('title') | Al-Amanah Mobile</title>
    <link rel="icon" href="/icon-amanah.png" type="image/png">
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            background: #eef8fd;
            color: #1e293b;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }
        .card {
            background: #ffffff;
            border: 1px solid #e0f2fe;
            border-radius: 28px;
            box-shadow: 0 20px 45px -15px rgba(61, 122, 186, 0.18);
            max-width: 420px;
            width: 100%;
            padding: 32px 24px;
            text-align: center;
        }
        .logo {
            width: 56px;
            height: 56px;
            border-radius: 18px;
            background: linear-gradient(135deg, #3D7ABA, #20B5E8);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: #ffffff;
            font-weight: 800;
            font-size: 20px;
            margin-bottom: 16px;
            box-shadow: 0 10px 20px -8px rgba(32, 181, 232, 0.55);
        }
        .code {
            display: inline-block;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.06em;
            color: #3D7ABA;
            background: #f0f9ff;
            padding: 4px 12px;
            border-radius: 999px;
            margin-bottom: 10px;
        }
        h1 {
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 8px;
        }
        p {
            font-size: 13px;
            line-height: 1.6;
            color: #64748b;
            margin-bottom: 22px;
        }
        .actions {
            display: flex;
            gap: 10px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .btn-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #3D7ABA, #20B5E8);
            color: #ffffff;
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            padding: 10px 18px;
            border-radius: 14px;
            border: none;
            cursor: pointer;
            box-shadow: 0 8px 18px -6px rgba(61, 122, 186, 0.45);
        }
        .btn-secondary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #f8fafc;
            color: #475569;
            text-decoration: none;
            font-size: 13px;
            font-weight: 600;
            padding: 10px 18px;
            border-radius: 14px;
            border: 1px solid #e2e8f0;
            cursor: pointer;
        }
        .brand {
            margin-top: 22px;
            font-size: 11px;
            color: #94a3b8;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="logo">@yield('code')</div>
        <br>
        <span class="code">KODE @yield('code')</span>
        <h1>@yield('title')</h1>
        <p>@yield('message')</p>
        <div class="actions">
            @yield('actions')
        </div>
        <div class="brand">Al-Amanah Mobile</div>
    </div>
</body>
</html>
