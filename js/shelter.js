async function loadShelterTopBar(title = "Dashboard") {
    hydrateTopBarFromCache(title);

    const { data: authData, error: authError } = await supabaseClient.auth.getUser();

    if (authError) throw authError;

    const user = authData.user;
    if (!user) {
        window.location.href = "index.html";
        return;
    }

    const { data: shelter, error: shelterError } = await supabaseClient
        .from("shelters")
        .select("*")
        .eq("auth_user_id", user.id)
        .single();

    if (shelterError) throw shelterError;

    const topBarData = {
        title: title,
        name: shelter.name || "Refugio",
        email: shelter.contact_email || user.email || "",
        photo: shelter.photo_url || "assets/images/default-shelter.png"
    };

    setCachedTopBar(topBarData);
    loadTopBar(topBarData);

    return { user, shelter };
}
