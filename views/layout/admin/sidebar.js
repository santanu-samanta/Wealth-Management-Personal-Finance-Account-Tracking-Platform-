<ul class="navbar-nav sidebar sidebar-dark accordion" id="accordionSidebar"
    style="background-color:#1F2937;">

    <!-- Brand -->
    <a class="sidebar-brand d-flex align-items-center justify-content-center" href="/admin/dashboard">
        <div class="sidebar-brand-icon">
            <i class="fas fa-user-shield"></i>
        </div>
        <div class="sidebar-brand-text mx-2">Admin Panel</div>
    </a>

    <hr class="sidebar-divider my-0">

    <!-- Dashboard -->
    <li class="nav-item active">
        <a class="nav-link" href="/admin/dashboard">
            <i class="fas fa-fw fa-tachometer-alt"></i>
            <span>Dashboard</span>
        </a>
    </li>

    <hr class="sidebar-divider">

    <div class="sidebar-heading">Management</div>

    <!-- User Management -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/users">
            <i class="fas fa-fw fa-users"></i>
            <span>User Management</span>
        </a>
    </li>

    <!-- CMS Management -->
    <li class="nav-item">
        <a class="nav-link collapsed" href="#" data-toggle="collapse" data-target="#cmsMenu">
            <i class="fas fa-fw fa-file-alt"></i>
            <span>CMS Management</span>
        </a>
        <div id="cmsMenu" class="collapse">
            <div class="bg-white py-2 collapse-inner rounded">
                <a class="collapse-item" href="/admin/about-us">About Us</a>
                <a class="collapse-item" href="/admin/privacy-policy">Policys</a>

            </div>
        </div>
    </li>

    <!-- FAQ -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/faqs">
            <i class="fas fa-fw fa-question-circle"></i>
            <span>FAQ Management</span>
        </a>
    </li>

    <!-- Blogs -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/blogs">
            <i class="fas fa-fw fa-blog"></i>
            <span>Blog Management</span>
        </a>
    </li>

    <!-- Subscription -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/subscriptions">
            <i class="fas fa-fw fa-tags"></i>
            <span>Subscription Management</span>
        </a>
    </li>

    <!-- Support -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/support">
            <i class="fas fa-fw fa-headset"></i>
            <span>Support Management</span>
        </a>
    </li>

    <hr class="sidebar-divider">

    <div class="sidebar-heading">Settings</div>

    <!-- Profile -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/profile">
            <i class="fas fa-fw fa-user-cog"></i>
            <span>Profile Settings</span>
        </a>
    </li>

    <!-- Change Password -->
    <li class="nav-item">
        <a class="nav-link" href="/admin/change-password">
            <i class="fas fa-fw fa-key"></i>
            <span>Change Password</span>
        </a>
    </li>

    <!-- Logout -->
    <li class="nav-item">
        <a class="nav-link text-danger" href="/admin/logout">
            <i class="fas fa-fw fa-sign-out-alt"></i>
            <span>Logout</span>
        </a>
    </li>

    <hr class="sidebar-divider d-none d-md-block">

</ul>
